//Declares tables/columns.

// src/data/db/watermelon/schema.ts
import { appSchema, tableSchema } from "@nozbe/watermelondb";

/**
 * Notes:
 * - We store Supabase bigint IDs as strings locally (remote_id, location_id, etc.)
 * - We store timestamptz as epoch milliseconds (number) locally (updated_at)
 * - Soft delete + versioning are included for incremental sync
 */
export const schema = appSchema({
    version: 2,
    tables: [
        tableSchema({
            name: "menu_categories",
            columns: [
                { name: "remote_id", type: "string", isIndexed: true },   // menu_categories.id
                { name: "location_id", type: "string", isIndexed: true }, // locations.id
                { name: "name", type: "string" },
                { name: "sort_order", type: "number", isOptional: true }, // bigint nullable

                { name: "version", type: "number" },                      // bigint
                { name: "updated_at", type: "number" },                   // epoch ms
                { name: "is_deleted", type: "boolean" }
            ]
        }),

        tableSchema({
            name: "menu_items",
            columns: [
                { name: "remote_id", type: "string", isIndexed: true },    // menu_items.id
                { name: "category_id", type: "string", isOptional: true, isIndexed: true }, // menu_categories.id
                { name: "location_id", type: "string", isOptional: true, isIndexed: true }, // locations.id

                { name: "name", type: "string" },
                { name: "description", type: "string", isOptional: true },

                { name: "in_stock", type: "boolean" },
                { name: "price", type: "number" },                         // double precision

                { name: "web_link", type: "string", isOptional: true },
                { name: "placement", type: "number", isOptional: true },   // double precision
                { name: "pos_image", type: "string", isOptional: true },
                { name: "order_image", type: "string", isOptional: true },

                { name: "version", type: "number" },
                { name: "updated_at", type: "number" },
                { name: "is_deleted", type: "boolean" }
            ]
        }),

        tableSchema({
            name: "menu_snapshot",
            columns: [
                { name: "remote_id", type: "string", isIndexed: true },    // menu_snapshot.id
                { name: "location_id", type: "string", isIndexed: true },  // locations.id

                { name: "menu_version", type: "number", isOptional: true }, // bigint nullable
                { name: "menu_hash", type: "string", isOptional: true },

                // updated_at can be null in your schema
                { name: "updated_at", type: "number" }    // epoch ms
            ]
        }),

        tableSchema({
            name: "menu_subcategories",
            columns: [
                { name: "remote_id", type: "string", isIndexed: true },     // menu_subcategories.id
                { name: "category_id", type: "string", isOptional: true, isIndexed: true }, // menu_categories.id

                { name: "name", type: "string" },
                { name: "placement", type: "number", isOptional: true },    // bigint nullable

                { name: "version", type: "number" },
                { name: "updated_at", type: "number" },
                { name: "is_deleted", type: "boolean" }
            ]
        }),

        tableSchema({
            name: "modifier_sets",
            columns: [
                { name: "remote_id", type: "string", isIndexed: true },     // modifier_sets.id
                { name: "name", type: "string" },

                { name: "min", type: "number", isOptional: true },          // bigint nullable
                { name: "max", type: "number", isOptional: true },          // bigint nullable

                { name: "version", type: "number" },
                { name: "updated_at", type: "number" },
                { name: "is_deleted", type: "boolean" }
            ]
        }),

        tableSchema({
            name: "modifier_items",
            columns: [
                { name: "remote_id", type: "string", isIndexed: true }, // modifier_items.id
                { name: "name", type: "string" },

                { name: "version", type: "number" },
                { name: "updated_at", type: "number" },
                { name: "is_deleted", type: "boolean" }
            ]
        }),

        tableSchema({
            name: "modifier_relations",
            columns: [
                { name: "remote_id", type: "string", isIndexed: true },     // modifier_relations.id
                { name: "modifier", type: "string", isIndexed: true },      // modifier_items.id
                { name: "modifier_set", type: "string", isIndexed: true },  // modifier_sets.id

                { name: "version", type: "number" },
                { name: "updated_at", type: "number" },
                { name: "is_deleted", type: "boolean" }
            ]
        }),

        tableSchema({
            name: "transactions",
            columns: [
                { name: "remote_id", type: "string", isIndexed: true },
                { name: "location_id", type: "string", isOptional: true, isIndexed: true },
                { name: "order_name", type: "string", isOptional: true },

                { name: "subtotal", type: "number", isOptional: true },
                { name: "discount_total", type: "number", isOptional: true },
                { name: "tax", type: "number", isOptional: true },
                { name: "total", type: "number", isOptional: true },
                { name: "tip", type: "number", isOptional: true },

                { name: "order_type", type: "string", isOptional: true },
                { name: "created_at", type: "number" },

                { name: "client_id", type: "string", isOptional: true, isIndexed: true }
            ]
        }),

        tableSchema({
            name: "transaction_events",
            columns: [
                { name: "remote_id", type: "string", isIndexed: true },
                { name: "transaction_id", type: "string", isIndexed: true },
                { name: "employee_id", type: "string", isOptional: true },

                { name: "transaction_type", type: "string", isOptional: true },
                { name: "ticket_status", type: "string", isOptional: true },
                { name: "order_status", type: "string", isOptional: true },

                { name: "payload", type: "string", isOptional: true },

                { name: "client_id", type: "string", isOptional: true, isIndexed: true }
            ]
        }),

        tableSchema({
            name: "transaction_items",
            columns: [
                { name: "remote_id", type: "string", isIndexed: true },
                { name: "transaction_id", type: "string", isIndexed: true },
                { name: "menu_item_id", type: "string", isOptional: true, isIndexed: true },

                { name: "quantity", type: "number", isOptional: true },
                { name: "base_price", type: "number", isOptional: true },
                { name: "item_total", type: "number", isOptional: true },

                { name: "modifiers", type: "string", isOptional: true },
                { name: "notes", type: "string", isOptional: true },
                { name: "voided", type: "boolean", isOptional: true },

                { name: "client_id", type: "string", isOptional: true, isIndexed: true }
            ]
        })
    ]
});