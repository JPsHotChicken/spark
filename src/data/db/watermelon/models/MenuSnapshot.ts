//stores “what version of menu is on this device.”
import { Model } from "@nozbe/watermelondb";


import { field, text } from "@nozbe/watermelondb/decorators";

export default class MenuSnapshot extends Model {
    static table = "menu_snapshot";

    // Supabase columns
    @text("remote_id") remoteId!: string;          // public.menu_snapshot.id (bigint) stored as string
    @text("location_id") locationId!: string;      // bigint -> string

    @field("menu_version") menuVersion!: number | null;
    @text("menu_hash") menuHash!: string | null;

    @field("updated_at") updatedAt!: number | null; // epoch ms (can be null in your schema)
}