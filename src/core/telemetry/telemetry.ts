// src/core/telemetry/telemetry.ts
//
// This is the TELEMETRY FACADE.
//
// Everything in the app should call THIS file instead of importing Sentry directly.
// That gives you one consistent interface and prevents dependency spread.
//
// Franchise-grade POS goals supported here:
// - Errors are captured consistently across checkout/sync/boot/db.
// - Metadata is attached in a predictable way.
// - You can disable telemetry in dev or swap providers later without rewrites.

import { AppError, toAppError, type AppErrorMeta } from "../errors/AppError";
import {
    addSentryBreadcrumb,
    captureSentryError,
    captureSentryMessage,
    initSentry,
    setSentryContext,
    setSentryUser,
    type TelemetryContext,
} from "./sentry";

// Global context you can set once (location/device/employee).
// This prevents you from having to pass locationId into every capture call.
let _baseContext: TelemetryContext = {};

// Whether telemetry is enabled (mirrors sentry.ts internal enabled).
let _telemetryInitialized = false;

/**
 * Initialize telemetry once at app startup.
 *
 * Call this from your root layout / boot provider startup.
 * Example:
// initTelemetry({
//   dsn: env.EXPO_PUBLIC_SENTRY_DSN,
//   environment: __DEV__ ? "development" : "production",
//   release: env.EXPO_PUBLIC_BUILD_VERSION,
//   app: "pos",
// });
 */
export function initTelemetry(params: {
    dsn?: string;
    environment?: string;
    release?: string;
    enabled?: boolean; // optional override
    app?: string;
}) {
    if (_telemetryInitialized) return;
    _telemetryInitialized = true;

    // Initialize provider (Sentry today).
    initSentry({
        dsn: params.dsn,
        environment: params.environment,
        release: params.release,
        enabled: params.enabled,
    });

    // Set a base tag for which app this is.
    if (params.app) {
        _baseContext.app = params.app;
        setSentryContext({ app: params.app });
    }
}

/**
 * Update base context once you know device/location/employee.
 * Call this after activation and after login.
 */
export function setTelemetryContext(ctx: Partial<TelemetryContext>) {
    _baseContext = { ..._baseContext, ...ctx };
    setSentryContext(_baseContext);
}

/**
 * Set the current "user" for telemetry.
 * In POS this is typically the employee.
 */
export function setTelemetryUser(user: { id: string; name?: string } | null) {
    setSentryUser(user);
}

/**
 * Breadcrumbs: lightweight timeline events.
 * Use these to trace flows like:
 * - boot: "boot.begin", "boot.db_ready", "boot.menu_loaded"
 * - checkout: "checkout.add_item", "checkout.compute_totals", "checkout.payment_start"
 */
export function addBreadcrumb(b: {
    message: string;
    category?: string;
    level?: "debug" | "info" | "warning" | "error";
    data?: Record<string, unknown>;
}) {
    addSentryBreadcrumb(b);
}

/**
 * Capture an error (unknown or AppError) with consistent structure.
 *
 * - Always produces an AppError (so codes/meta are stable).
 * - Merges in base context (location/device/employee).
 * - Safe place to add future sinks (file logs, server logs, etc).
 */
export function captureError(
    err: unknown,
    fallback: { code: string; message: string; level?: "debug" | "info" | "warn" | "error" | "fatal" },
    ctx?: {
        step?: string;
        transactionId?: string | number;
        transactionClientId?: string | number;
        meta?: AppErrorMeta;
    }
): AppError {
    const appErr = toAppError(err, {
        code: fallback.code,
        message: fallback.message,
        level: fallback.level ?? "error",
        meta: ctx?.meta ?? {},
    });

    // Merge base context + call-specific context.
    const mergedCtx: TelemetryContext = {
        ..._baseContext,
        step: ctx?.step,
        transactionId: ctx?.transactionId,
        transactionClientId: ctx?.transactionClientId,
        meta: ctx?.meta,
    };

    // Send to provider.
    captureSentryError(appErr, mergedCtx);

    return appErr;
}

/**
 * Capture a message (use sparingly).
 * For example: "menu sync completed" might be too noisy.
 * Better: breadcrumbs + errors.
 */
export function captureMessage(message: string, level: "info" | "warning" | "error" = "info") {
    captureSentryMessage(message, level);
}