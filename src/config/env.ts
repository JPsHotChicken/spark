/**
 * Centralized environment configuration.
 * Only values that are truly build-time belong here.
 */

function requireEnv(name: string): string {
    const value = process.env[`EXPO_PUBLIC_${name}`];
    if (!value) {
        throw new Error(`Missing environment variable: EXPO_PUBLIC_${name}`);
    }
    return value;
}

export const env = {
    // Supabase config (public + required)
    SUPABASE_URL: requireEnv("SUPABASE_URL"),
    SUPABASE_ANON_KEY: requireEnv("SUPABASE_ANON_KEY"),

    // Optional flags
    APP_ENV: process.env.EXPO_PUBLIC_APP_ENV ?? "development",
    NODE_ENV: process.env.NODE_ENV ?? "development",

    // Sync tuning
    MENU_SNAPSHOT_POLL_MS: 60_000,
};