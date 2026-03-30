import { Model } from "@nozbe/watermelondb";
import { field, text } from "@nozbe/watermelondb/decorators";

export default class ModifierRelations extends Model {
    static table = "modifier_relations";

    // Supabase columns
    @text("remote_id") remoteId!: string;          // public.modifier_relations.id (bigint) stored as string
    @text("modifier") modifierId!: string;         // modifier_items.id (bigint) stored as string
    @text("modifier_set") modifierSetId!: string;  // modifier_sets.id (bigint) stored as string

    @field("version") version!: number;
    @field("updated_at") updatedAt!: number;       // epoch ms
    @field("is_deleted") isDeleted!: boolean;
}