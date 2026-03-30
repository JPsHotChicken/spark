import { Q } from "@nozbe/watermelondb";
import { database } from "../db/watermelon/database";
import MenuItems from "../db/watermelon/models/MenuItems";
import { batchUpsertByRemoteId, toEpochMs, toId } from "./wm";

export type SupabaseMenuItemRow = {
    id: number | string;
    category_id: number | string | null;
    location_id: number | string | null;
    name: string;
    description: string | null;
    in_stock: boolean;
    price: number; // double precision
    web_link: string | null;
    placement: number | null; // double precision
    pos_image: string | null;
    order_image: string | null;
    version: number;
    updated_at: string;
    is_deleted: boolean;
};

const TABLE = "menu_items";

export const menuItemsRepo = {
    async listByLocation(locationId: string) {
        const col = database.get<MenuItems>(TABLE);
        return col
            .query(Q.where("location_id", locationId), Q.where("is_deleted", false), Q.sortBy("placement", Q.asc))
            .fetch();
    },

    async listByCategory(categoryId: string) {
        const col = database.get<MenuItems>(TABLE);
        return col
            .query(Q.where("category_id", categoryId), Q.where("is_deleted", false), Q.sortBy("placement", Q.asc))
            .fetch();
    },

    async upsertManyFromSupabase(rows: SupabaseMenuItemRow[]) {

        const rowsWithRemoteId = rows.map(r => ({
            ...r, remote_id: String(r.id)
        }));
        await batchUpsertByRemoteId<MenuItems>(database, TABLE, rowsWithRemoteId as any, (rec, row) => {
            (rec as any).remoteId = toId(row.id);
            (rec as any).categoryId = row.category_id ? toId(row.category_id) : null;
            (rec as any).locationId = row.location_id ? toId(row.location_id) : null;

            (rec as any).name = row.name ?? "";
            (rec as any).description = row.description ?? null;
            (rec as any).inStock = Boolean(row.in_stock);
            (rec as any).price = Number(row.price ?? 0);

            (rec as any).webLink = row.web_link ?? null;
            (rec as any).placement = row.placement ?? null;
            (rec as any).posImage = row.pos_image ?? null;
            (rec as any).orderImage = row.order_image ?? null;

            (rec as any).version = Number(row.version ?? 1);
            (rec as any).updatedAt = toEpochMs(row.updated_at);
            (rec as any).isDeleted = Boolean(row.is_deleted);
        });
    }
};