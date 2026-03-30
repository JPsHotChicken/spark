# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Spark is a React Native/Expo POS (Point of Sale) application for "JP's Hot Chicken" (bundle ID: `com.jpshotchicken.spark`). It targets iOS, Android, and web platforms. The app is offline-first, location-scoped, and designed for in-store use on dedicated devices.

## Coding style:
do not over-engineer
keep code modular
prefer simple, production-usable patterns
write all code with comments

## Development Commands

```bash
npm start          # Start Expo development server
npm run ios        # Run on iOS simulator (requires native build)
npm run android    # Run on Android emulator (requires native build)
npm run web        # Run in web browser
```

This project uses `expo-dev-client` (custom development builds), not Expo Go. Native modules like Stripe Terminal and WatermelonDB require a native build. The `ios/` and `android/` directories are gitignored and generated via `npx expo prebuild`.

## Architecture

### Layered Structure

```
app/                    Screen routes (expo-router, file-based)
src/
  boot/                 App startup sequence + BootProvider context
  clients/              External service drivers (Supabase, Stripe, printers)
  config/               Environment vars, constants, feature flags
  core/                 Cross-cutting: errors, logging, telemetry
  data/
    db/watermelon/      WatermelonDB schema, models, database setup
    repositories/       Data access layer (only approved DB read/write path)
  device/               Device activation + secure storage
  domain/               Pure business logic (order building, totals, discounts)
  realtime/             Local event bus + LAN websocket (future KDS)
  services/             Orchestration layer coordinating domain + data
  sync/                 Menu sync engine + order outbox
  ui/
    components/         Reusable UI components
    hooks/              React hooks (useMenu, useCart, useCheckout, etc.)
    screens/            Screen-level components (PosHomeScreen, CheckoutScreen)
    theme/              Colors, typography, spacing tokens
```

### Routing (expo-router)

- `app/_layout.tsx` - Root Stack navigator wrapped in `<BootProvider>`
- `app/index.tsx` - Entry point: checks boot state, redirects to auth or POS
- `app/auth/activate.tsx` - One-time device activation (activation key + Supabase)
- `app/auth/authenticate.tsx` - Employee auth (currently byppassable to POS)
- `app/pos/_layout.tsx` - POS route group layout
- `app/pos/home.tsx` - Main POS screen (delegates to `PosHomeScreen`)

### Boot Sequence

`src/boot/boot.ts` runs at startup via `BootProvider` (React Context). It reads activation state from `expo-secure-store`. If not activated, it short-circuits. If activated, it starts menu sync (non-blocking) and returns `BootData` with `activated`, `locationId`, and `fingerprint`. Boot steps in `src/boot/bootSteps/` handle DB init, cache loading, realtime setup, and printer warmup.

### Data Layer (WatermelonDB)

- SQLite-backed offline-first database with JSI enabled
- Schema at `src/data/db/watermelon/schema.ts` (currently v2)
- Models use WatermelonDB decorators (`@field`, `@text`, `@readonly`)
- All Supabase bigint IDs stored as strings via `toId()` helper
- Timestamps stored as epoch milliseconds via `toEpochMs()` helper
- Repositories in `src/data/repositories/` are the only approved DB access path
- Bulk sync uses `batchUpsertByRemoteId()` from `src/data/repositories/wm.ts`

### Menu Sync Engine

`src/sync/menu/menuSync.ts` is a module-level state machine that:
1. Subscribes to Supabase realtime (`menu_snapshot` table changes)
2. Polls as fallback (60s interval via `src/config/env.ts`)
3. Debounces rapid triggers (250ms) and queues one sync if already in-flight
4. Pull: fetches snapshot + full menu from Supabase (`menuPull.ts`)
5. Apply: upserts categories/items into WatermelonDB (`menuApply.ts`)
6. Writes local snapshot after successful apply

### Error Handling

Single `AppError` type (`src/core/errors/AppError.ts`) with stable error codes (`src/core/errors/codes.ts`). Convention: `<domain>.<feature>.<failure>` (e.g., `sync.menu_pull_failed`). All errors route through `toAppError()` for consistency. Telemetry uses a facade over Sentry (`src/core/telemetry/telemetry.ts`).

### External Services

- **Supabase**: Auth, realtime subscriptions, and data source. Client singleton in `src/clients/supabase/client.ts`. Requires `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` env vars.
- **Stripe Terminal**: In-person card payments (beta SDK). Stub at `src/clients/stripe/terminal.ts`.
- **ESC/POS Printers**: Receipt and kitchen ticket printing. Templates in `src/clients/printers/templates/`.

### Key Patterns

- **Location-scoped**: All data filtered by `location_id`. Each device bound to one location via activation.
- **Offline-first**: WatermelonDB as source of truth for UI reads. Sync pushes/pulls in background.
- **Secure storage**: Activation state (locationId, fingerprint, deviceName) in `expo-secure-store`, never plain text.
- **Pure domain logic**: `src/domain/orders/orderBuilder.ts` is a pure function — no side effects, deterministic output with UUIDs for client-side IDs.
- **Idempotent upserts**: All sync operations use `remote_id` matching to safely re-apply data.

## TypeScript

Strict mode enabled. Extends `expo/tsconfig.base`. Babel decorators plugin configured for WatermelonDB model decorators.
