//menu selectors.
// src/ui/hooks/useMenu.ts
//
// UI Hook: useMenu()
//
// PURPOSE (franchise-grade POS):
// - Provide the POS UI with a simple, reactive view of the current menu.
// - Read from the LOCAL cache (WatermelonDB) so the POS works offline.
// - Do NOT own network lifecycle here (realtime, polling, initial sync).
//   Those belong in boot/sync services so they run once per app.
//
// What this hook does:
// - Subscribes to local DB changes for menu categories + items.
// - Exposes a stable API for screens:
//   - categories
//   - status (loading/ready/error)
//   - refresh() (optional manual "pull now" trigger)
//   - itemsByCategory(categoryId)
//
// What this hook does NOT do:
// - It does NOT call Supabase.
// - It does NOT start intervals.
// - It does NOT start realtime.
//
// NOTE:
// - This hook assumes you have a WatermelonDB database instance exported as `database`.
// - It also assumes menu tables are named `menu_categories` and `menu_items`.
//   If your schema uses different names, change the TABLE_* constants below.

import { useEffect, useMemo, useState } from "react";

import { logger } from "../../core/logging/logger";

// Watermelon database instance (local cache).
// If your project exports it differently, adjust this import.
import { database } from "../../db/database";

// -----------------------------
// Table names (adjust if needed)
// -----------------------------
const TABLE_CATEGORIES = "menu_categories";
const TABLE_ITEMS = "menu_items";

// -----------------------------
// Minimal UI-facing types
// (Keep UI types small; domain can have richer types)
// -----------------------------
export type UiMenuCategory = {
    id: string;
    name: string;
    // Optional ordering fields (if your DB has them).
    sort_order?: number;
};

export type UiMenuItem = {
    id: string;
    name: string;
    price: number;
    category_id?: string | null;
    categoryId?: string | null; // tolerate either naming
    // Optional fields if you have them.
    is_active?: boolean;
};

export type MenuStatus = "loading" | "ready" | "error";

export type UseMenuResult = {
    categories: UiMenuCategory[];
    status: MenuStatus;

    // Optional manual refresh.
    // In a franchise POS, sync runs in the background (boot/service).
    // refresh() is just a user-triggered "pull now".
    refresh: () => Promise<void>;

    // Fast selector: UI asks for items in a category.
    itemsByCategory: (categoryId: string) => UiMenuItem[];
};

// ------------------------------------------------------------
// Optional refresh bridge
// ------------------------------------------------------------
//
// We do not want UI hooks importing sync modules directly,
// because that couples UI to network logic.
//
// Instead, sync layer (boot/menuSync service) can register a function here:
//   registerMenuRefresh(async () => { ...pull latest menu... })
//
// Then UI can call menu.refresh() without knowing how sync works.
let _refreshImpl: null | (() => Promise<void>) = null;

export function registerMenuRefresh(fn: () => Promise<void>) {
    _refreshImpl = fn;
}

// ------------------------------------------------------------
// Hook implementation
// ------------------------------------------------------------
export function useMenu(): UseMenuResult {
    // Raw local data state.
    const [categories, setCategories] = useState<UiMenuCategory[]>([]);
    const [items, setItems] = useState<UiMenuItem[]>([]);

    // Status is UI-friendly: show loading text / retry.
    const [status, setStatus] = useState<MenuStatus>("loading");

    useEffect(() => {
        let mounted = true;

        // We subscribe to local DB observables.
        // Watermelon queries can be observed and will re-emit when rows change.
        // This gives you realtime UI updates without manual state wiring.
        const subs: Array<{ unsubscribe: () => void }> = [];

        (async () => {
            try {
                setStatus("loading");

                // Get collections. If table names are wrong, this will throw.
                const categoryCollection: any = database.collections.get(TABLE_CATEGORIES);
                const itemCollection: any = database.collections.get(TABLE_ITEMS);

                // Query all categories/items.
                // You can add sorting here later (e.g. order by sort_order).
                const categoryQuery: any = categoryCollection.query();
                const itemQuery: any = itemCollection.query();

                // Subscribe to categories.
                const catSub = categoryQuery.observe().subscribe((rows: any[]) => {
                    if (!mounted) return;

                    const mapped: UiMenuCategory[] = (rows ?? []).map((r: any) => ({
                        id: String(r.id),
                        name: String(r.name ?? ""),
                        sort_order: r.sort_order ?? r.sortOrder ?? undefined,
                    }));

                    // Sort if sort_order exists; otherwise keep DB order.
                    mapped.sort((a, b) => {
                        const ao = a.sort_order ?? 0;
                        const bo = b.sort_order ?? 0;
                        return ao - bo;
                    });

                    setCategories(mapped);
                });
                subs.push(catSub);

                // Subscribe to items.
                const itemSub = itemQuery.observe().subscribe((rows: any[]) => {
                    if (!mounted) return;

                    const mapped: UiMenuItem[] = (rows ?? []).map((r: any) => ({
                        id: String(r.id),
                        name: String(r.name ?? ""),
                        price: Number(r.price ?? r.base_price ?? 0),
                        category_id: r.category_id ?? r.categoryId ?? r.category_id ?? null,
                        categoryId: r.categoryId ?? r.category_id ?? null,
                        is_active: r.is_active ?? r.active ?? undefined,
                    }));

                    setItems(mapped);
                });
                subs.push(itemSub);

                // Mark ready once subscriptions are active.
                // Note: data may still be empty if the menu hasn't been synced yet.
                if (mounted) setStatus("ready");

                logger.debug("menu hook subscribed", {
                    step: "ui.useMenu.subscribe",
                    tables: [TABLE_CATEGORIES, TABLE_ITEMS],
                });
            } catch (err) {
                // If local DB is not initialized or schema/table mismatch happens,
                // this is a serious issue for POS. We surface error state.
                if (mounted) setStatus("error");

                logger.error({
                    code: "menu.local_subscribe_failed",
                    message: "Failed to subscribe to local menu data",
                    err,
                    step: "ui.useMenu.subscribe",
                    meta: { TABLE_CATEGORIES, TABLE_ITEMS },
                });
            }
        })();

        return () => {
            mounted = false;
            for (const s of subs) {
                try {
                    s.unsubscribe();
                } catch {
                    // no-op
                }
            }
        };
    }, []);

    // Build a fast lookup of items per category.
    // This is computed locally, no DB/network.
    const itemsByCategory = useMemo(() => {
        // Pre-index items by category id for quick UI rendering.
        const map = new Map<string, UiMenuItem[]>();

        for (const it of items) {
            const catId = String(it.categoryId ?? it.category_id ?? "");
            if (!catId) continue;

            const arr = map.get(catId) ?? [];
            arr.push(it);
            map.set(catId, arr);
        }

        // Optional: sort items by name for predictable UI.
        // If you have an explicit sort_order, use that instead.
        for (const [k, arr] of map.entries()) {
            arr.sort((a, b) => String(a.name).localeCompare(String(b.name)));
            map.set(k, arr);
        }

        return (categoryId: string) => map.get(String(categoryId)) ?? [];
    }, [items]);

    async function refresh() {
        // UI-triggered refresh.
        // The sync layer should register a refresh function.
        if (!_refreshImpl) {
            logger.warn("menu.refresh called but no refresh implementation is registered", {
                step: "ui.useMenu.refresh",
            });
            return;
        }

        try {
            // Optional: you can set loading state while refreshing.
            // We keep status as "ready" because local menu still exists.
            await _refreshImpl();
        } catch (err) {
            logger.error({
                code: "menu.refresh_failed",
                message: "Menu refresh failed",
                err,
                step: "ui.useMenu.refresh",
            });
        }
    }

    return {
        categories,
        status,
        refresh,
        itemsByCategory,
    };
}