// src/boot/bootSteps/startRealtimeSync.step.ts

/**
 * Boot Step: Start Supabase realtime subscription so menu updates trigger sync.
 *
 * This does NOT replace the initial sync.
 * It only keeps things fresh after startup.
 */

import { getActivatedLocationId } from "../../device/activationStorage"; // <-- adjust if needed
import { subscribeToMenuSnapshot, Unsubscribe } from "../../sync/menu/realtimeSubscribe"; // <-- adjust if needed
import { triggerMenuSync } from "../../sync/menu/menuSync"; // <-- if you have this; otherwise see note below

let unsubscribe: Unsubscribe | null = null;

export async function startRealtimeSyncStep(): Promise<void> {
  const locationId = await getActivatedLocationId();

  if (!locationId) {
    console.log("[boot] No locationId yet, skipping realtime");
    return;
  }

  // Avoid double subscription if boot runs twice in dev.
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }

  console.log("[boot] Subscribing to menu realtime for location:", locationId);

  unsubscribe = subscribeToMenuSnapshot(locationId, () => {
    console.log("[realtime] menu_snapshot changed -> trigger sync");
    // If your menuSync.ts doesn't expose triggerMenuSync(),
    // then export something like triggerMenuSync() that calls syncOnce()
    triggerMenuSync();
  });
}

/**
 * Optional cleanup if you ever want to unsubscribe on logout/deactivate.
 */
export function stopRealtimeSync(): void {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
}