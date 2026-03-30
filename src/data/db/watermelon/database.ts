//Sets up WatermelonDB adapter.
//Exports the database instance.


// src/data/db/watermelon/database.ts
import { Database } from "@nozbe/watermelondb";
import SQLiteAdapter from "@nozbe/watermelondb/adapters/sqlite";

import { schema } from "./schema";

// Models (your files)
import MenuCategories from "./models/MenuCategories";
import MenuItems from "./models/MenuItems";
import MenuSnapshot from "./models/MenuSnapshot";
import MenuSubcategories from "./models/MenuSubcategories";
import ModifierRelations from "./models/ModifierRelations";
import ModifierSets from "./models/ModifierSets";
import ModifierItems from "./models/ModifierItems";
import Transactions from "./models/Transactions";
import TransactionEvents from "./models/TransactionEvents";
import TransactionItems from "./models/TransactionItems";

/**
 * WatermelonDB uses a local SQLite db under the hood.
 * - dbName is the filename (without extension) on device.
 * - jsi=true improves performance (recommended for production).
 */
const adapter = new SQLiteAdapter({
    schema,
    dbName: "spark",
    jsi: true
});

export const database = new Database({
    adapter,
    modelClasses: [
        MenuCategories,
        MenuItems,
        MenuSnapshot,
        MenuSubcategories,
        ModifierRelations,
        ModifierSets,
        ModifierItems,
        Transactions,
        TransactionEvents,
        TransactionItems
    ]
});