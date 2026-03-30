// src/menu/poller.ts

/**
 * This file implements a simple polling loop.
 * Polling is the reliable fallback if realtime drops.
 */

export type StopPoller = () => void;

/**
 * Start a poller that runs `fn()` every `intervalMs`.
 */
export function startMenuPoller(fn: () => void, intervalMs: number): StopPoller {
    // Run once immediately (so we don't wait a full interval)
    fn();

    // Schedule repeated execution
    const id = setInterval(fn, intervalMs);

    // Return a stop function
    return () => {
        clearInterval(id);
    };
}