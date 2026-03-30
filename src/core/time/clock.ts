// What it does: Central time helpers.
// In Spark specifically:
// Use monotonic time for retries/backoff.
// Use consistent now() for timestamps written to local DB.

////////////////////////////


// src/core/time/clock.ts
//
// Time abstraction for the app.
//
// Franchise-grade POS reasons:
// - Transactions/events need consistent timestamps.
// - Later you'll want tests that don't depend on real clock time.
// - A single place to manage "business time" logic (timezone, formatting, etc).

export type Clock = {
    // Unix epoch milliseconds.
    nowMs: () => number;

    // Date object for convenience.
    nowDate: () => Date;

    // ISO string for storage/logging.
    nowISO: () => string;

    // Sleep helper for retry loops (menu polling, backoff, etc).
    sleep: (ms: number) => Promise<void>;
};

// Default real clock.
export const clock: Clock = {
    nowMs: () => Date.now(),
    nowDate: () => new Date(),
    nowISO: () => new Date().toISOString(),
    sleep: (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),
};

/**
 * Create a fixed clock (useful for tests).
 * Example:
 *   const c = makeFixedClock("2026-02-14T12:00:00.000Z");
 */
export function makeFixedClock(iso: string): Clock {
    const fixed = new Date(iso).getTime();

    return {
        nowMs: () => fixed,
        nowDate: () => new Date(fixed),
        nowISO: () => new Date(fixed).toISOString(),
        sleep: (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)),
    };
}