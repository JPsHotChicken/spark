import { Model } from "@nozbe/watermelondb";
import { field, text } from "@nozbe/watermelondb/decorators";

export default class MenuSubcategories extends Model {
    static table = "menu_subcategories";

    // Supabase columns
    @text("remote_id") remoteId!: string;          // public.menu_subcategories.id (bigint) stored as string
    @text("category_id") categoryId!: string | null; // bigint -> string

    @text("name") name!: string;
    @field("placement") placement!: number | null; // bigint

    @field("version") version!: number;
    @field("updated_at") updatedAt!: number;       // epoch ms
    @field("is_deleted") isDeleted!: boolean;
}