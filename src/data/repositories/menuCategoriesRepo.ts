import { Q } from "@nozbe/watermelondb";
import { database } from "../db/watermelon/database";
import MenuCategories from "../db/watermelon/models/MenuCategories";
import { batchUpsertByRemoteId, toEpochMs, toId } from "./wm";

export type SupabaseMenuCategoryRow = {
    id: number | string;
    location_id: number | string;
    name: string;
    sort_order: number | null;
    version: number;
    updated_at: string;
    is_deleted: boolean;
};

const TABLE = "menu_categories";

export const menuCategoriesRepo = {
    async listByLocation(locationId: string) {
        const col = database.get<MenuCategories>(TABLE);
        return col
            .query(
                Q.where("location_id", locationId),
                Q.where("is_deleted", false),
                Q.sortBy("sort_order", Q.asc)
            )
            .fetch();
    },

    // async upsertManyFromSupabase(rows: SupabaseMenuCategoryRow[]) {
    //     await batchUpsertByRemoteId<MenuCategories>(database, TABLE, rows as any, (rec, row) => {
    //         (rec as any).remoteId = toId(row.id);
    //         (rec as any).locationId = toId(row.location_id);
    //         (rec as any).name = row.name ?? "";
    //         (rec as any).sortOrder = row.sort_order ?? null;
    //         (rec as any).version = Number(row.version ?? 1);
    //         (rec as any).updatedAt = toEpochMs(row.updated_at);
    //         (rec as any).isDeleted = Boolean(row.is_deleted);
    //     });
    // }

    async upsertManyFromSupabase(rows: SupabaseMenuCategoryRow[]) {
        const rowsWithRemoteId = rows.map(r => ({
            ...r, remote_id: String(r.id)
        }));
        await batchUpsertByRemoteId<MenuCategories>(database, TABLE, rowsWithRemoteId, (rec, row) => {
            (rec as any).remoteId = toId(row.id);
            (rec as any).locationId = toId(row.location_id);
            (rec as any).name = row.name ?? "";
            (rec as any).sortOrder = row.sort_order ?? null;
            (rec as any).version = Number(row.version ?? 1);
            (rec as any).updatedAt = toEpochMs(row.updated_at);
            (rec as any).isDeleted = Boolean(row.is_deleted);
        });
    }
};