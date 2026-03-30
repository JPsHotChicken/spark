

// src/core/errors/AppError.ts
//
// Single, standard error shape for the entire Spark POS ecosystem.
//
// Why this matters for a franchise-grade POS:
// - Every crash/error must be searchable and consistent across devices/locations.
// - We need stable error "codes" so you can aggregate + alert reliably (not by message text).
// - We need safe metadata to debug checkout/sync/db issues without leaking secrets/payment data.
// - We need to wrap "unknown" errors from libraries into a predictable envelope.

export type AppErrorLevel = "debug" | "info" | "warn" | "error" | "fatal";

// Keep as string so you can evolve without refactors.
// Use namespaces like: "checkout.payment_failed", "db.write_failed", "sync.menu_pull_failed".
export type AppErrorCode = string;

// Metadata must be JSON-safe-ish and non-sensitive.
// Examples of good meta:
//   { locationId, deviceId, step: "createTransaction", transactionClientId }
// Examples of BAD meta:
//   { cardNumber, stripeSecretKey, full customer PII, auth tokens }
export type AppErrorMeta = Record<string, unknown>;

export type AppErrorInit = {
    code: AppErrorCode;
    message: string;
    level?: AppErrorLevel;
    meta?: AppErrorMeta;
    cause?: unknown; // the original thrown thing (Error/string/whatever)
};

// The single error type we standardize around.
export class AppError extends Error {
    public readonly code: AppErrorCode;
    public readonly level: AppErrorLevel;
    public readonly meta: AppErrorMeta;
    public readonly cause?: unknown;

    constructor(init: AppErrorInit) {
        super(init.message);

        // Ensure instanceof works correctly after transpilation.
        Object.setPrototypeOf(this, new.target.prototype);

        this.name = "AppError";
        this.code = init.code;
        this.level = init.level ?? "error";
        this.meta = init.meta ?? {};
        this.cause = init.cause;
    }

    // JSON-friendly representation for logs/telemetry.
    // We intentionally do NOT include the full `cause` object here.
    // Telemetry layer may capture cause separately in a safe way.
    public toJSON() {
        return {
            name: this.name,
            code: this.code,
            level: this.level,
            message: this.message,
            meta: this.meta,
        };
    }
}

// Type guard.
export function isAppError(value: unknown): value is AppError {
    return value instanceof AppError;
}

/**
 * Convert unknown thrown values into AppError.
 *
 * Use this in every catch block in the app through logger/telemetry,
 * so you never deal with mystery error shapes.
 */
export function toAppError(
    err: unknown,
    fallback: { code: AppErrorCode; message: string; level?: AppErrorLevel; meta?: AppErrorMeta }
): AppError {
    if (isAppError(err)) return err;

    // If it's a normal Error, preserve message/stack via cause.
    if (err instanceof Error) {
        return new AppError({
            code: fallback.code,
            message: fallback.message || err.message || "Unknown error",
            level: fallback.level ?? "error",
            meta: fallback.meta ?? {},
            cause: err,
        });
    }

    // If it's a string or other primitive, wrap it.
    return new AppError({
        code: fallback.code,
        message: fallback.message || "Unknown error",
        level: fallback.level ?? "error",
        meta: {
            ...(fallback.meta ?? {}),
            thrown: typeof err === "string" ? err : undefined,
            thrownType: typeof err,
        },
        cause: err,
    });
}