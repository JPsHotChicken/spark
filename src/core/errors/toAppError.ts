// src/core/errors/toAppError.ts
//
// Converts ANY thrown value into a standardized AppError.
//
// Why this matters for Spark POS:
// - Libraries throw different shapes (Error, string, PostgREST error, etc).
// - We never want "unknown" or inconsistent error structures.
// - Every captured error must have a stable `code` and safe metadata.
// - Prevent leaking sensitive fields into telemetry.
//
// This function is used by logger + telemetry layers.
// Most of the app should never manually construct AppError directly.

import { AppError, isAppError, type AppErrorLevel, type AppErrorMeta } from "./AppError";

export type ToAppErrorOptions = {
  code: string;              // Required stable error code
  message: string;           // Safe human-readable message
  level?: AppErrorLevel;     // Default: "error"
  meta?: AppErrorMeta;       // Extra safe context
};

/**
 * Convert unknown error into AppError.
 *
 * Rules:
 * - If already AppError → return it
 * - If normal Error → preserve stack via cause
 * - If string/primitive → wrap it
 * - Always ensure stable code + message exist
 */
export function toAppError(
  err: unknown,
  options: ToAppErrorOptions
): AppError {
  // If it's already AppError, do NOT wrap again.
  if (isAppError(err)) {
    return err;
  }

  const { code, message, level = "error", meta } = options;

  // Case 1: Standard JS Error
  if (err instanceof Error) {
    return new AppError({
      code,
      message: message || err.message || "Unexpected error",
      level,
      meta: mergeMeta(meta, extractCommonErrorMeta(err)),
      cause: err,
    });
  }

  // Case 2: Supabase/PostgREST style error objects
  if (isObject(err)) {
    return new AppError({
      code,
      message,
      level,
      meta: mergeMeta(meta, sanitizeObject(err)),
      cause: err,
    });
  }

  // Case 3: String thrown
  if (typeof err === "string") {
    return new AppError({
      code,
      message,
      level,
      meta: mergeMeta(meta, { thrown: err }),
      cause: err,
    });
  }

  // Case 4: Unknown primitive
  return new AppError({
    code,
    message,
    level,
    meta: mergeMeta(meta, { thrownType: typeof err }),
    cause: err,
  });
}

/* --------------------------------------------------
   Helpers
-------------------------------------------------- */

/**
 * Extract common useful fields from native Error.
 */
function extractCommonErrorMeta(error: Error): AppErrorMeta {
  return {
    originalMessage: error.message,
    name: error.name,
  };
}

/**
 * Basic object check.
 */
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Merge metadata safely.
 */
function mergeMeta(
  base?: AppErrorMeta,
  extra?: AppErrorMeta
): AppErrorMeta {
  return {
    ...(base ?? {}),
    ...(extra ?? {}),
  };
}

/**
 * Remove obviously sensitive keys.
 * Keep this conservative.
 */
function sanitizeObject(obj: Record<string, unknown>): AppErrorMeta {
  const blocked = new Set([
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

  for (const [key, value] of Object.entries(obj)) {
    if (blocked.has(key)) continue;

    if (typeof value === "string") {
      out[key] = value.length > 500
        ? value.slice(0, 500) + "…(truncated)"
        : value;
      continue;
    }

    try {
      JSON.stringify(value);
      out[key] = value;
    } catch {
      out[key] = String(value);
    }
  }

  return out;
}