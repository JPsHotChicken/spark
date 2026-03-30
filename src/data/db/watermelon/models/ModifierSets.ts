import { Model } from "@nozbe/watermelondb";
import { field, text } from "@nozbe/watermelondb/decorators";

export default class ModifierSets extends Model {
    static table = "modifier_sets";

    // Supabase columns
    @text("remote_id") remoteId!: string;          // public.modifier_sets.id (bigint) stored as string
    @text("name") name!: string;

    @field("min") min!: number | null;             // bigint
    @field("max") max!: number | null;             // bigint

    @field("version") version!: number;
    @field("updated_at") updatedAt!: number;       // epoch ms
    @field("is_deleted") isDeleted!: boolean;
}