// src/boot/boot.ts
import { getActivationState } from "../device/activationStorage";

// Menu sync orchestration (pulls from Supabase, writes to WatermelonDB)
import { startMenuSync } from "../sync/menu/menuSync";

// Optional: import your database if you want to force initialization during boot.
// If this import causes issues, delete it and boot will still work.
// import { database } from "../data/db/watermelon/database";

import type { BootData } from "./bootState";

// This function runs at app start.
// Keep it deterministic and fast.
export async function boot(): Promise<BootData> {
    // 1) Read device activation state from secure storage.
    const activation = await getActivationState();

    // 2) If not activated, stop here (auth screens will route to activation).
    if (!activation) {
        return {
            activated: false,
            locationId: null,
            fingerprint: null,
        };
    }

    // 3) OPTIONAL: initialize DB early (Watermelon typically initializes on import).
    // This is here so you have a single place to do "system startup".
    // If you later need migrations or adapters, you do it here.
    // void database; // Touch it so bundler keeps it (optional).

    // 4) Start menu sync (do not block boot on network work).
    // - Realtime triggers when menu_snapshot changes
    // - Polling acts as a fallback
    // - Sync writes into WatermelonDB so the POS can render offline

    console.log("Device has reached post Activation");
    console.log("[boot] activation.locationId ->", activation.locationId);

    try {
        startMenuSync(activation.locationId);
    } catch {
        // If sync fails to start, we still allow the app to boot.
        // The POS can show "No menu loaded" until sync is fixed.
    }



    return {
        activated: true,
        locationId: activation.locationId,
        fingerprint: activation.fingerprint,
    };
}