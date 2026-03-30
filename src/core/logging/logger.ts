

// src/core/logging/logger.ts
//
// Central logger for the app.
//
// Philosophy:
// - In dev: logs help you move fast.
// - In prod: we keep logs minimal and route important issues to telemetry.
// - Everything goes through one place so you can later add file logs / remote logs.
//
// Franchise-grade POS goals:
// - Checkout bugs must include stable error codes and context.
// - Sync/DB failures must capture location/device identifiers.
// - Avoid leaking sensitive data to logs.

import { captureError, addBreadcrumb } from "../telemetry/telemetry";
import type { AppErrorMeta } from "../errors/AppError";

type LogLevel = "debug" | "info" | "warn" | "error";

function isDev() {
    // Expo/RN provides __DEV__.
    // If you ever port to web/node, adjust here.
    // eslint-disable-next-line no-undef
    return typeof __DEV__ !== "undefined" ? __DEV__ : false;
}

function format(prefix: string, msg: string, meta?: AppErrorMeta) {
    if (!meta) return `${prefix} ${msg}`;
    return `${prefix} ${msg} ${safeJson(meta)}`;
}

function safeJson(value: unknown) {
    try {
        return JSON.stringify(value);
    } catch {
        return String(value);
    }
}

export const logger = {
    /**
     * Debug logs: dev-only.
     * Use for local flow tracing (menu sync steps, screen state).
     */
    debug(msg: string, meta?: AppErrorMeta) {
        if (!isDev()) return;
        // Keep it simple. Your POS team will rely on consistent prefixes.
        // eslint-disable-next-line no-console
        console.log(format("[debug]", msg, meta));
    },

    /**
     * Info logs: dev-only by default.
     * If you want info in production later, flip this behavior here.
     */
    info(msg: string, meta?: AppErrorMeta) {
        if (!isDev()) return;
        // eslint-disable-next-line no-console
        console.log(format("[info]", msg, meta));
    },

    /**
     * Warn logs:
     * - Dev: console.warn
     * - Prod: breadcrumb (lightweight), not an error
     */
    warn(msg: string, meta?: AppErrorMeta) {
        if (isDev()) {
            // eslint-disable-next-line no-console
            console.warn(format("[warn]", msg, meta));
        } else {
            // In production, warnings become breadcrumbs so they help explain later crashes.
            addBreadcrumb({
                message: msg,
                category: "warn",
                level: "warning",
                data: meta as Record<string, unknown> | undefined,
            });
        }
    },

    /**
     * Error logs:
     * - Dev: console.error
     * - Prod: capture to telemetry with a stable code + context
     *
     * IMPORTANT: ALWAYS pass a stable `code` so issues group correctly.
     */
    error(params: {
        code: string;
        message: string;
        err?: unknown;
        meta?: AppErrorMeta;
        step?: string;
        transactionId?: string | number;
        transactionClientId?: string | number;
    }) {
        const { code, message, err, meta, step, transactionId, transactionClientId } = params;

        if (isDev()) {
            // eslint-disable-next-line no-console
            console.error(format("[error]", `${code}: ${message}`, meta));
            if (err) {
                // eslint-disable-next-line no-console
                console.error(err);
            }
        }

        // Always capture in telemetry (telemetry decides if it's enabled).
        captureError(
            err ?? new Error(message),
            { code, message, level: "error" },
            { meta, step, transactionId, transactionClientId }
        );
    },
};