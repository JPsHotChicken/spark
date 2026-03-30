import { Model } from "@nozbe/watermelondb";
import { field, text } from "@nozbe/watermelondb/decorators";

export default class MenuCategories extends Model {
    static table = "menu_categories";

    // Supabase columns
    @text("remote_id") remoteId!: string;          // public.menu_categories.id (bigint) stored as string
    @text("location_id") locationId!: string;      // bigint -> string

    @text("name") name!: string;
    @field("sort_order") sortOrder!: number | null;

    @field("version") version!: number;
    @field("updated_at") updatedAt!: number;       // store as epoch ms locally
    @field("is_deleted") isDeleted!: boolean;
}