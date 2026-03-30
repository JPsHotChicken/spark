// src/menu/realtimeSubscribe.ts

/**
 * This file subscribes to Supabase realtime changes.
 * We listen to menu_snapshot changes for the activated location.
 * When the snapshot changes, we trigger a sync.
 */

import { supabase } from "../../clients/supabase/client";

/** Minimal signature for unsubscribe */
export type Unsubscribe = () => void;

/**
 * Subscribe to menu_snapshot changes for a location.
 * Calls onChange() any time a relevant change happens.
 */
export function subscribeToMenuSnapshot(locationId: string, onChange: () => void): Unsubscribe {
    // Create a realtime channel (Supabase JS v2 pattern)
    const channel = supabase.channel(`menu_snapshot_location_${locationId}`);

    // Listen to inserts/updates/deletes on menu_snapshot for this location
    channel.on(
        "postgres_changes",
        {
            event: "*",
            schema: "public",
            table: "menu_snapshot",
            filter: `location_id=eq.${locationId}`,
        },
        () => {
            // Any change to snapshot means "menu might have changed"
            onChange();
        }
    );

    // Start subscription
    channel.subscribe();

    // Return an unsubscribe function
    return () => {
        supabase.removeChannel(channel);
    };
}