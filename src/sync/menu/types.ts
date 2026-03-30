// src/menu/types.ts

/**
 * This file defines the types for:
 * - Supabase rows (incoming)
 * - Local sync state (last snapshot applied)
 * - Pull results (what we fetched from Supabase)
 */

/** Supabase row: menu_snapshot */
export type SupabaseMenuSnapshotRow = {
    id: number;
    location_id: number;
    menu_version: number | null;
    menu_hash: string | null;
    updated_at: string | null; // timestamptz in Supabase -> string in JS
};

/** Supabase row: menu_categories */
export type SupabaseMenuCategoryRow = {
    id: number;
    location_id: number;
    name: string;
    sort_order: number | null;
    version: number;
    updated_at: string; // timestamptz
    is_deleted: boolean;
};

/** Supabase row: menu_items */
export type SupabaseMenuItemRow = {
    id: number;
    location_id: number;
    category_id: number | null;
    name: string;
    description: string | null;
    in_stock: boolean | null;
    price: number;
    web_link: string | null;
    placement: number | null;
    pos_image: string | null;
    order_image: string | null;
    version: number;
    updated_at: string; // timestamptz
    is_deleted: boolean;
};

/**
 * What we store locally as "last applied snapshot"
 * We store menu_hash and menu_version so we can skip work if unchanged.
 */
export type LocalMenuSnapshotState = {
    locationId: string;
    menuHash: string | null;
    menuVersion: number | null;
    updatedAtMs: number | null;
};

/**
 * The payload returned by pulling from Supabase.
 * For MVP we pull categories + items (enough to render menu).
 * You can extend later with modifiers, groups, etc.
 */
export type MenuPullResult = {
    snapshot: SupabaseMenuSnapshotRow | null;
    categories: SupabaseMenuCategoryRow[];
    items: SupabaseMenuItemRow[];
};

/**
 * Utility: convert Supabase timestamptz string -> ms number.
 * WatermelonDB expects timestamps as numbers.
 */
export function toMs(ts: string | null | undefined): number | null {
    if (!ts) return null;
    const ms = new Date(ts).getTime();
    return Number.isFinite(ms) ? ms : null;
}