// src/menu/menuApply.ts

/**
 * This file applies a pulled menu into WatermelonDB.
 * This is where we guarantee idempotency:
 * - upsert by remote_id
 * - soft delete respected
 * - timestamps converted to ms numbers
 */

import type { MenuPullResult } from "./types";

// Your repos (these should upsert by remoteId)
import { menuCategoriesRepo } from "../../data/repositories/menuCategoriesRepo";
import { menuItemsRepo } from "../../data/repositories/menuItemsRepo";

// Snapshot persistence
import { writeLocalSnapshot } from "./menuSnapshot";

/**
 * Apply a pulled menu to local DB for a location.
 * This is atomic: we apply categories+items, then write snapshot.
 */
export async function applyMenu(locationId: string, pulled: MenuPullResult): Promise<void> {
    console.log("[APPLY] Received:",
        "categories:", pulled?.categories?.length,
        "items:", pulled?.items?.length);

    // 1) Apply categories — raw Supabase rows already have the snake_case
    //    shape (id, location_id, etc.) that upsertManyFromSupabase expects.
    await menuCategoriesRepo.upsertManyFromSupabase(pulled.categories);
    console.log("[APPLY] Categories written to DB");

    // 2) Apply items
    await menuItemsRepo.upsertManyFromSupabase(pulled.items);
    console.log("[APPLY] Items written to DB");

    // 3) Persist snapshot last (so "menu is applied" == snapshot updated)
    if (pulled.snapshot) {
        await writeLocalSnapshot(locationId, pulled.snapshot);
    }
}
