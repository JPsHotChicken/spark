// src/core/errors/codes.ts
//
// Central registry for stable error codes.
//
// Why this exists:
// - Prevents random string codes scattered everywhere.
// - Makes Sentry grouping predictable.
// - Allows future alerting by code (not message text).
//
// Convention:
// <domain>.<feature>.<failure>
//
// Example:
// boot.activation_read_failed
// db.init_failed
// sync.menu_start_failed
//
// Keep codes stable once released to production.

export const codes = {
    // -------------------------------------------------
    // BOOT DOMAIN
    // -------------------------------------------------
    boot: {
        // Failed to read activation from secure storage
        activation_read_failed: "boot.activation_read_failed",

        // Activation exists but is malformed or incomplete
        activation_invalid: "boot.activation_invalid",

        // Database initialization failed during boot
        db_init_failed: "boot.db_init_failed",

        // Starting menu sync threw unexpectedly
        menu_sync_start_failed: "boot.menu_sync_start_failed",
    },

    // -------------------------------------------------
    // DEVICE DOMAIN
    // -------------------------------------------------
    device: {
        secure_store_read_failed: "device.secure_store_read_failed",
        secure_store_write_failed: "device.secure_store_write_failed",
        fingerprint_missing: "device.fingerprint_missing",
    },

    // -------------------------------------------------
    // SYNC DOMAIN (early startup-related)
    // -------------------------------------------------
    sync: {
        menu_start_failed: "sync.menu_start_failed",
        menu_pull_failed: "sync.menu_pull_failed",
        realtime_subscribe_failed: "sync.realtime_subscribe_failed",
    },

    // -------------------------------------------------
    // DATABASE DOMAIN
    // -------------------------------------------------
    db: {
        read_failed: "db.read_failed",
        write_failed: "db.write_failed",
        migration_failed: "db.migration_failed",
    },
} as const;

// Optional helper type if you want autocomplete safety later.
export type ErrorCode =
    | typeof codes.boot[keyof typeof codes.boot]
    | typeof codes.device[keyof typeof codes.device]
    | typeof codes.sync[keyof typeof codes.sync]
    | typeof codes.db[keyof typeof codes.db];