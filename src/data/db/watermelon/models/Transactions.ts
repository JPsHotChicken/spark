// src/data/db/watermelon/models/Transactions.ts
// Local representation of public.transactions

import { Model } from "@nozbe/watermelondb";
import { field, text } from "@nozbe/watermelondb/decorators";

export default class Transactions extends Model {
    static table = "transactions";

    // Supabase columns

    @text("remote_id") remoteId!: string; // public.transactions.id (bigint) stored as string
    @text("location_id") locationId!: string | null;

    @text("order_name") orderName!: string | null;

    @field("subtotal") subtotal!: number | null;
    @field("discount_total") discountTotal!: number | null;
    @field("tax") tax!: number | null;
    @field("total") total!: number | null;
    @field("tip") tip!: number | null;

    @text("order_type") orderType!: string | null; // enum stored as string

    @field("created_at") createdAt!: number | null; // epoch ms

    @text("client_id") clientId!: string | null; // bigint -> string
}