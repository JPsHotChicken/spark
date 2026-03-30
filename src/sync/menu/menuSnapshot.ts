// src/menu/menuSnapshot.ts

/**
 * This file manages the local snapshot state.
 * The snapshot is our "single cheap check" to know if menu changed.
 *
 * We read/write snapshot state in WatermelonDB via your menuSnapshotRepo.
 */

import type { LocalMenuSnapshotState } from "./types";
import { toMs } from "./types";

// Local repo that writes/reads the cached snapshot row
import { menuSnapshotRepo } from "../../data/repositories/menuSnapshotRepo";

// Supabase snapshot type
import type { SupabaseMenuSnapshotRow } from "./types";

/**
 * Read the last applied snapshot from local DB.
 * If none exists, return null.
 */
export async function readLocalSnapshot(locationId: string): Promise<LocalMenuSnapshotState | null> {
    // Read from local DB
    const row = await menuSnapshotRepo.getByLocation(locationId);

    // If no local snapshot stored yet, return null
    if (!row) return null;

    // Map from model -> simple state
    return {
        locationId,
        menuHash: row.menuHash ?? null,
        menuVersion: row.menuVersion ?? null,
        updatedAtMs: typeof row.updatedAt === "number" ? row.updatedAt : null,
    };
}

/**
 * Write the snapshot we just pulled from Supabase into local DB.
 * This becomes our "last applied" state.
 */
export async function writeLocalSnapshot(locationId: string, snapshot: SupabaseMenuSnapshotRow): Promise<void> {
    // Convert timestamptz -> ms
    const updatedAtMs = toMs(snapshot.updated_at);

    // Upsert into local DB
    await menuSnapshotRepo.upsert({
        locationId,
        remoteId: String(snapshot.id),
        menuHash: snapshot.menu_hash ?? null,
        menuVersion: snapshot.menu_version ?? null,
        updatedAt: updatedAtMs ?? Date.now(),
    });
}

/**
 * Decide if we should sync based on snapshot differences.
 * - If we have no local snapshot -> sync
 * - If menu_hash changed -> sync
 * - If menu_version changed -> sync
 */
export function shouldSync(local: LocalMenuSnapshotState | null, remote: SupabaseMenuSnapshotRow | null): boolean {
    // If remote snapshot doesn't exist, we can't sync (treat as "no change")
    if (!remote) return false;

    // If no local snapshot, we must sync (first run)
    if (!local) return true;

    // If hash changed, menu changed
    if ((local.menuHash ?? null) !== (remote.menu_hash ?? null)) return true;

    // If version changed, menu changed
    if ((local.menuVersion ?? null) !== (remote.menu_version ?? null)) return true;

    // Otherwise, no sync needed
    return false;
}