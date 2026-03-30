// src/core/telemetry/sentry.ts
//
// Sentry implementation details live here.
// The rest of the app should NOT import Sentry directly.
// Instead, the app calls src/core/telemetry/telemetry.ts.
//
// Franchise-grade POS reasons:
// - You might later swap Sentry, add another sink, or disable in dev.
// - Centralizing makes it impossible to forget to sanitize metadata.

import * as Sentry from "@sentry/react-native";
import type { AppError, AppErrorMeta } from "../errors/AppError";

// Keep this small and safe.
// Add fields that help you debug issues by store/device/role/build.
export type TelemetryContext = {
    // "pos" | "kds" | "admin" etc.
    app?: string;

    // Useful when you have multiple franchise locations.
    locationId?: string;

    // Unique device fingerprint / id once you have it.
    deviceId?: string;

    // Active employee (if logged in).
    employeeId?: string;

    // Useful for checkout/transactions.
    transactionId?: string | number;
    transactionClientId?: string | number;

    // A “step” breadcrumb like: "boot.loadMenu", "checkout.computeTotals".
    step?: string;

    // Any extra safe context.
    meta?: AppErrorMeta;
};

let _enabled = false;

/**
 * Initialize Sentry once at app startup (root layout / entry).
 *
 * NOTE:
 * - Keep Sentry disabled in dev unless you explicitly want dev noise.
 * - Use an env var like EXPO_PUBLIC_SENTRY_DSN.
 */
export function initSentry(params: {
    dsn?: string;
    environment?: string; // "development" | "staging" | "production"
    enabled?: boolean; // force override
    release?: string; // optional build version string
}) {
    const enabled = params.enabled ?? Boolean(params.dsn) && params.environment !== "development";
    _enabled = enabled;

    if (!enabled) return;

    Sentry.init({
        dsn: params.dsn,
        environment: params.environment,
        release: params.release,
        // Keep it conservative early. You can increase sampling later.
        tracesSampleRate: 0.0, // start at 0; add later when you want perf tracing
    });
}

/**
 * Attach "who/where" context to Sentry.
 * Call this after activation/login (location/device/employee known).
 */
export function setSentryContext(ctx: TelemetryContext) {
    if (!_enabled) return;

    // Tags are indexed and great for filtering dashboards.
    if (ctx.app) Sentry.setTag("app", ctx.app);
    if (ctx.locationId) Sentry.setTag("locationId", String(ctx.locationId));
    if (ctx.deviceId) Sentry.setTag("deviceId", String(ctx.deviceId));
    if (ctx.employeeId) Sentry.setTag("employeeId", String(ctx.employeeId));

    // "Context" objects are good for richer details (not all indexed).
    Sentry.setContext("pos", {
        locationId: ctx.locationId,
        deviceId: ctx.deviceId,
        employeeId: ctx.employeeId,
    });
}

/**
 * Set user identity in Sentry.
 * For POS: employee is usually the "user" (not the consumer).
 */
export function setSentryUser(user: { id: string; name?: string } | null) {
    if (!_enabled) return;
    Sentry.setUser(user);
}

/**
 * Breadcrumbs are lightweight timeline events leading up to an error.
 * Great for checkout + sync debugging.
 */
export function addSentryBreadcrumb(b: {
    message: string;
    category?: string;
    level?: "debug" | "info" | "warning" | "error";
    data?: Record<string, unknown>;
}) {
    if (!_enabled) return;
    Sentry.addBreadcrumb({
        message: b.message,
        category: b.category,
        level: b.level,
        data: b.data,
    });
}

/**
 * Capture an AppError to Sentry safely.
 * We sanitize metadata and attach stable fields.
 */
export function captureSentryError(err: AppError, ctx?: TelemetryContext) {
    if (!_enabled) return;

    Sentry.withScope((scope) => {
        // Indexable tags for searching/alerting.
        scope.setTag("code", err.code);
        scope.setTag("level", err.level);

        // Attach safe structured context.
        scope.setContext("appError", err.toJSON());

        if (ctx?.step) scope.setTag("step", ctx.step);
        if (ctx?.transactionId != null) scope.setTag("transactionId", String(ctx.transactionId));
        if (ctx?.transactionClientId != null) scope.setTag("transactionClientId", String(ctx.transactionClientId));

        if (ctx?.meta) scope.setContext("meta", sanitizeMeta(ctx.meta));
        if (err.meta) scope.setContext("errorMeta", sanitizeMeta(err.meta));

        // Capture the underlying cause if it's an Error, otherwise capture the AppError itself.
        if (err.cause instanceof Error) {
            Sentry.captureException(err.cause);
        } else {
            Sentry.captureException(err);
        }
    });
}

/**
 * Capture messages for debugging/ops.
 * Use sparingly to avoid noise.
 */
export function captureSentryMessage(message: string, level: "info" | "warning" | "error" = "info") {
    if (!_enabled) return;
    Sentry.captureMessage(message, level);
}

/**
 * Keep metadata safe:
 * - Remove obvious sensitive keys.
 * - Truncate huge strings.
 * - Ensure JSON-safe values.
 */
function sanitizeMeta(meta: AppErrorMeta): AppErrorMeta {
    const blockedKeys = new Set([
        "authorization",
        "token",
        "access_token",
        "refresh_token",
        "password",
        "secret",
        "apiKey",
        "stripeSecretKey",
        "cardNumber",
        "cvc",
    ]);

    const out: AppErrorMeta = {};

    for (const [k, v] of Object.entries(meta)) {
        if (blockedKeys.has(k)) continue;

        if (typeof v === "string") {
            // Avoid massive payloads in telemetry.
            out[k] = v.length > 500 ? v.slice(0, 500) + "…(truncated)" : v;
            continue;
        }

        // Avoid functions / symbols / extremely deep objects.
        // We keep it conservative: if it’s not JSON-like, stringify it.
        try {
            JSON.stringify(v);
            out[k] = v;
        } catch {
            out[k] = String(v);
        }
    }

    return out;
}