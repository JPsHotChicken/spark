import { Q } from "@nozbe/watermelondb";
import { database } from "../db/watermelon/database";
import MenuSubcategories from "../db/watermelon/models/MenuSubcategories";
import { batchUpsertByRemoteId, toEpochMs, toId } from "./wm";

export type SupabaseMenuSubcategoryRow = {
    id: number | string;
    name: string;
    placement: number | null;
    category_id: number | string | null;
    version: number;
    updated_at: string;
    is_deleted: boolean;
};

const TABLE = "menu_subcategories";

export const menuSubcategoriesRepo = {
    async listByCategory(categoryId: string) {
        const col = database.get<MenuSubcategories>(TABLE);
        return col
            .query(Q.where("category_id", categoryId), Q.where("is_deleted", false), Q.sortBy("placement", Q.asc))
            .fetch();
    },

    async upsertManyFromSupabase(rows: SupabaseMenuSubcategoryRow[]) {
        await batchUpsertByRemoteId<MenuSubcategories>(database, TABLE, rows as any, (rec, row) => {
            (rec as any).remoteId = toId(row.id);
            (rec as any).categoryId = row.category_id ? toId(row.category_id) : null;

            (rec as any).name = row.name ?? "";
            (rec as any).placement = row.placement ?? null;

            (rec as any).version = Number(row.version ?? 1);
            (rec as any).updatedAt = toEpochMs(row.updated_at);
            (rec as any).isDeleted = Boolean(row.is_deleted);
        });
    }
};