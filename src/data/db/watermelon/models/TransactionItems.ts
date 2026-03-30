// src/data/db/watermelon/models/TransactionItems.ts
// Local representation of public.transaction_items

import { Model } from "@nozbe/watermelondb";
import { field, text } from "@nozbe/watermelondb/decorators";

export default class TransactionItems extends Model {
    static table = "transaction_items";

    // Supabase columns

    @text("remote_id") remoteId!: string; // public.transaction_items.id
    @text("transaction_id") transactionId!: string; // bigint -> string
    @text("menu_item_id") menuItemId!: string | null;

    @field("quantity") quantity!: number | null;

    @field("base_price") basePrice!: number | null;
    @field("item_total") itemTotal!: number | null;

    @text("modifiers") modifiers!: string | null; // jsonb stored as string
    @text("notes") notes!: string | null;

    @field("voided") voided!: boolean | null;

    @text("client_id") clientId!: string | null; // bigint -> string
}