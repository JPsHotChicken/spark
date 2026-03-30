import { Model } from "@nozbe/watermelondb";
import { field, text } from "@nozbe/watermelondb/decorators";

export default class ModifierItems extends Model {
    static table = "modifier_items";

    @text("remote_id") remoteId!: string;
    @text("name") name!: string;

    @field("version") version!: number;
    @field("updated_at") updatedAt!: number; // epoch ms
    @field("is_deleted") isDeleted!: boolean;
}