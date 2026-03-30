import { Model } from "@nozbe/watermelondb";
import { field, text } from "@nozbe/watermelondb/decorators";

export default class MenuItems extends Model {
    static table = "menu_items";

    // Supabase columns
    @text("remote_id") remoteId!: string;          // public.menu_items.id (bigint) stored as string
    @text("category_id") categoryId!: string | null; // bigint -> string
    @text("location_id") locationId!: string | null; // bigint -> string

    @text("name") name!: string;
    @text("description") description!: string | null;

    @field("in_stock") inStock!: boolean;
    @field("price") price!: number;                // double precision

    @text("web_link") webLink!: string | null;

    @field("placement") placement!: number | null; // double precision
    @text("pos_image") posImage!: string | null;
    @text("order_image") orderImage!: string | null;

    @field("version") version!: number;
    @field("updated_at") updatedAt!: number;       // epoch ms
    @field("is_deleted") isDeleted!: boolean;
}