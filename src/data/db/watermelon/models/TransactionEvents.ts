// src/data/db/watermelon/models/TransactionEvent.ts
// Local representation of public.transaction_events

import { Model } from "@nozbe/watermelondb";
import { field, text } from "@nozbe/watermelondb/decorators";

export default class TransactionEvents extends Model {
    static table = "transaction_events";

    // Supabase columns

    @text("remote_id") remoteId!: string; // public.transaction_events.id
    @text("transaction_id") transactionId!: string; // bigint -> string
    @text("employee_id") employeeId!: string | null;

    @text("transaction_type") transactionType!: string | null; // enum
    @text("ticket_status") ticketStatus!: string | null;       // enum
    @text("order_status") orderStatus!: string | null;         // enum

    @text("payload") payload!: string | null; // json stored as string

    @text("client_id") clientId!: string | null; // bigint -> string
}