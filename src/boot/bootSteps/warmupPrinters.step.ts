// src/boot/bootSteps/warmupPrinter.step.ts

/**
 * Boot Step: Printer warmup (optional).
 *
 * Safe to leave minimal right now.
 * Later you'll put:
 * - LAN printer discovery
 * - Connect to last-used printer
 * - Load printer capabilities
 */

export async function warmupPrinterStep(): Promise<void> {
    // Intentionally empty for now.
    // Keep the step so you have a consistent boot pipeline.
    console.log("[boot] Printer warmup skipped (stub)");
  }