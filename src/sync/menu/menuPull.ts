// src/menu/menuPull.ts

/**
 * This file pulls menu data from Supabase.
 * It does NOT write to local DB. It only fetches.
 */

import { supabase } from "../../clients/supabase/client";
import type { MenuPullResult, SupabaseMenuSnapshotRow, SupabaseMenuCategoryRow, SupabaseMenuItemRow } from "./types";

/**
 * Pull the current snapshot for a location (cheap check).
 */
export async function pullMenuSnapshot(locationId: string): Promise<SupabaseMenuSnapshotRow | null> {
    // Query the most recent snapshot row for this location
    const { data, error } = await supabase
        .from("menu_snapshot")
        .select("id, location_id, menu_version, menu_hash, updated_at")
        .eq("location_id", Number(locationId))
        .order("updated_at", { ascending: false })
        .limit(1);

    // If error, throw so caller can surface/log
    if (error) throw new Error(error.message);

    // Return latest or null
    return data && data.length ? (data[0] as SupabaseMenuSnapshotRow) : null;
}

/**
 * Pull full menu data for a location.
 * MVP: categories + items only.
 */
export async function pullFullMenu(locationId: string): Promise<Omit<MenuPullResult, "snapshot">> {
    // Pull categories
    const categoriesRes = await supabase
        .from("menu_categories")
        .select("id, location_id, name, sort_order, version, updated_at, is_deleted")
        .eq("location_id", Number(locationId));

    if (categoriesRes.error) throw new Error(categoriesRes.error.message);

    // Pull items
    const itemsRes = await supabase
        .from("menu_items")
        .select(
            "id, location_id, category_id, name, description, in_stock, price, web_link, placement, pos_image, order_image, version, updated_at, is_deleted"
        )
        .eq("location_id", Number(locationId));

    if (itemsRes.error) throw new Error(itemsRes.error.message);

    return {
        categories: (categoriesRes.data ?? []) as SupabaseMenuCategoryRow[],
        items: (itemsRes.data ?? []) as SupabaseMenuItemRow[],
    };
}

/**
 * Pull snapshot + full menu in one call.
 * This is what the sync orchestrator uses.
 */
export async function pullMenu(locationId: string): Promise<MenuPullResult> {
    // 1) Snapshot first
    const snapshot = await pullMenuSnapshot(locationId);

    // 2) Full pull
    const full = await pullFullMenu(locationId);

    return {
        snapshot,
        categories: full.categories,
        items: full.items,
    };
}