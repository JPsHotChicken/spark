// src/boot/bootSteps/initDb.step.ts

/**
 * Boot Step: Initialize local database (WatermelonDB).
 *
 * Why this exists:
 * - Any menu caching/sync depends on the DB being ready first.
 * - If this step is empty or skipped, apply/write will fail silently or throw.
 */

import { database } from "../../data/db/watermelon/database"; // <-- adjust if your path/name differs
import { logger } from "../../core/logging/logger";
import { codes } from "../../core/errors/codes";

export async function initDbStep(): Promise<void> {
    const step = "boot.initDb";
    // Basic "touch" that guarantees the DB module is loaded and initialized.
    // WatermelonDB typically initializes when the database instance is created,
    // but this step ensures boot order is correct and gives you a place to log errors.
    try {
        // Some apps expose an explicit init() you call here.
        // If you have one, call it instead of this "touch".
        //
        // Example:
        // await initDatabase();

        // This line forces a reference to a collection, which will error fast
        // if schema/models are broken.
        database.collections.get("menu_items"); // <-- change to ANY collection you definitely have

        //console.log("[boot] DB initialized");

        logger.debug("Db initialized", { step });
    } catch (err) {
        //console.error("[boot] DB init failed:", err);

        logger.error({
            code: codes.boot.db_init_failed,
            message: "Failed to initialize local database",
            err,
            step,
            meta: {
                collections: "menu_items",
            },
        });

        throw err; // Fail boot. Better than running with no DB.
    }
}