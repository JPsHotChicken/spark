// src/sync/menu/menuSync.ts

/**
 * Menu Sync Orchestrator
 *
 * Responsibilities:
 *  - Kick off an immediate initial sync (first load)
 *  - Keep menu fresh via:
 *      - Realtime subscription (menu_snapshot changes)
 *      - Polling fallback
 *  - Prevent overlapping sync runs
 *  - Provide a trigger function other parts of the app can call
 *
 * This file should be "dumb glue":
 *  - pull functions fetch remote data
 *  - apply functions write into WatermelonDB
 */

import { subscribeToMenuSnapshot, Unsubscribe } from "./realtimeSubscribe";
import { startMenuPoller, StopPoller } from "./poller"; // adjust if your file is named differently
import { pullMenuSnapshot, pullMenu } from "./menuPull"; // adjust if your file is named differently
import { applyMenu } from "./menuApply"; // adjust if your file is named differently

// -----------------------------
// Internal module state
// -----------------------------

let started = false;
let currentLocationId: string | null = null;

let unsubscribeRealtime: Unsubscribe | null = null;
let stopPoller: StopPoller | null = null;

// Used to prevent overlapping sync runs
let syncInFlight = false;

// Used to debounce rapid triggers (realtime can fire multiple events quickly)
let queued = false;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

// Small debounce window (ms). Keep it small so UI feels responsive.
const TRIGGER_DEBOUNCE_MS = 250;

// Optional: if you have a poll interval constant somewhere, keep it there.
// Otherwise poller.ts should own its interval.

// Exposed “trigger” function reference
let triggerFn: (() => void) | null = null;

// -----------------------------
// Public API
// -----------------------------

/**
 * Start menu sync for a location.
 * Safe to call multiple times; it will restart if locationId changes.
 */
export function startMenuSync(locationId: string): void {
    // If already started for same location, do nothing.

    if (started && currentLocationId === locationId) {
        return;
    }

    // If starting again (or changing locations), stop old resources first.
    stopMenuSync();

    started = true;
    currentLocationId = locationId;

    // Make trigger function available to other modules (realtime boot step, etc.)
    triggerFn = () => triggerMenuSyncInternal("external-trigger");

    // 1) Start realtime subscription (keeps menu up-to-date)
    unsubscribeRealtime = subscribeToMenuSnapshot(locationId, () => {
        triggerMenuSyncInternal("realtime");
    });

    // 2) Start polling fallback (covers missed realtime events / device sleeping)
    // poller should call the callback periodically
    stopPoller = startMenuPoller(() => {
        triggerMenuSyncInternal("poller");
    }, 60000);

    // 3) CRITICAL: do an initial sync immediately so first load works
    triggerMenuSyncInternal("startup");
}

/**
 * Stop all sync resources (realtime + polling).
 * Useful on logout / deactivate / switching locations.
 */
export function stopMenuSync(): void {
    started = false;

    if (unsubscribeRealtime) {
        unsubscribeRealtime();
        unsubscribeRealtime = null;
    }

    if (stopPoller) {
        stopPoller();
        stopPoller = null;
    }

    currentLocationId = null;
    triggerFn = null;

    // Reset trigger/sync state
    syncInFlight = false;
    queued = false;

    if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
    }
}

/**
 * Allow other parts of the app to trigger a sync.
 * Example: realtime boot step calls triggerMenuSync() on change.
 */
export function triggerMenuSync(): void {
    triggerFn?.();
}

// -----------------------------
// Internal helpers
// -----------------------------

/**
 * Debounced trigger entry point.
 * We debounce so rapid triggers collapse into one sync.
 */
function triggerMenuSyncInternal(source: string): void {


    console.log("triger");
    // If not started, ignore
    if (!started || !currentLocationId) return;

    // Debounce triggers
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }

    debounceTimer = setTimeout(() => {
        debounceTimer = null;
        void syncOnce(source);

    }, TRIGGER_DEBOUNCE_MS);
}

/**
 * Perform one sync run:
 *  - Pull snapshot (optional but recommended)
 *  - Pull full menu (or delta if you support that)
 *  - Apply to WatermelonDB
 *
 * Prevent overlapping runs:
 *  - If a sync is running, we mark "queued"
 *  - When current run finishes, if queued, run again once
 */
async function syncOnce(source: string): Promise<void> {

    console.log("[SYNC] syncOnce called, source:", source, "syncInFlight:",
        syncInFlight);
    if (!currentLocationId) return;

    // If a sync is already running, queue one more and bail.
    if (syncInFlight) {
        queued = true;
        return;
    }

    syncInFlight = true;


    try {
        console.log(`[menuSync] syncOnce begin (${source}) location=${currentLocationId}`);

        // 1) Pull snapshot (lets you detect "no changes" fast if you implement that)
        // If your snapshot strategy is different, you can remove this call.
        const snapshot = await pullMenuSnapshot(currentLocationId);

        // If your pullMenuSnapshot returns a version/hash, you can compare it and skip pullMenu.
        // For now we just pull the menu every time for correctness.
        // console.log("[menuSync] snapshot:", snapshot);

        // 2) Pull full menu
        const menuPayload = await pullMenu(currentLocationId);



        console.log("[SYNC] pullMenu returned:",
            "categories:", menuPayload?.categories?.length,
            "items:", menuPayload?.items?.length);



        // 3) Apply to local DB
        await applyMenu(currentLocationId, menuPayload);

        console.log(`[menuSync] syncOnce success (${source})`);
    } catch (err) {
        console.error(`[menuSync] syncOnce failed (${source}):`, err);
        // Do not throw; sync failures should not crash app boot.
    } finally {
        syncInFlight = false;

        // If triggers came in while we were syncing, run one more time.
        if (queued) {
            queued = false;
            // Run again immediately (no debounce) to catch up once.
            void syncOnce("queued");
        }
    }
}