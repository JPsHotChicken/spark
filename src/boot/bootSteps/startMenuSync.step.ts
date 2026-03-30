// src/boot/bootSteps/startMenuSync.step.ts

/**
 * Boot Step: Start menu sync engine.
 *
 * Requirements:
 * - We must be activated (have locationId)
 * - We should run an initial sync ASAP
 */

import { getActivatedLocationId } from "../../device/activationStorage"; // <-- adjust if needed
import { startMenuSync } from "../../sync/menu/menuSync"; // <-- adjust if needed

export async function startMenuSyncStep(): Promise<void> {
    const locationId = await getActivatedLocationId();

    if (!locationId) {
        console.log("[boot Step] No locationId yet, skipping menu sync start");
        return;
    }

    console.log("[boot Step] Starting menu sync for location:", locationId);

    // Start the sync engine (realtime/poller + internal sync pipeline)
    startMenuSync(locationId);

    // IMPORTANT:
    // Your menuSync.ts should do an initial sync immediately.
    // If it doesn't, you should add a "syncOnce()" call inside startMenuSync().
    //
    // If your startMenuSync currently doesn't expose syncOnce, then fix menuSync.ts
    // so it runs syncOnce() on start.
}