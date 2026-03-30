// src/boot/bootSteps/loadCache.step.ts

/**
 * Boot Step: Load cached menu from local DB.
 *
 * This is optional for "first ever install" (DB will be empty),
 * but very useful for:
 * - Offline-first experience
 * - Fast startup
 * - Debugging (proves UI can read from DB)
 */

import { database } from "../../db/database"; // <-- adjust if needed
import { getActivatedLocationId } from "../../device/activationStorage"; // <-- adjust if your function name differs

export async function loadCacheStep(): Promise<void> {
    try {
        const locationId = await getActivatedLocationId();

        // If not activated yet, skip cache load.
        if (!locationId) {
            console.log("[boot] No locationId yet, skipping cache load");
            return;
        }

        // Minimal DB read to verify cache exists.
        // Replace these collection names with the ones you actually have.
        const categories = await database.collections.get("menu_categories").query().fetch();
        const items = await database.collections.get("menu_items").query().fetch();

        console.log(`[boot] Cached categories: ${categories.length}`);
        console.log(`[boot] Cached items: ${items.length}`);

        // If you have a MenuStore/MenuContext, this is where you'd put it:
        // menuStore.setFromDb({ categories, items });
    } catch (err) {
        console.error("[boot] Cache load failed:", err);
        // Cache load failure should NOT hard crash the app.
        // Sync can still recover later.
    }
}