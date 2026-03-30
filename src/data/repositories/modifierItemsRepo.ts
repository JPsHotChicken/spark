import { Q } from "@nozbe/watermelondb";
import { database } from "../db/watermelon/database";
import ModifierItems from "../db/watermelon/models/ModifierItems";
import { batchUpsertByRemoteId, toEpochMs, toId } from "./wm";

export type SupabaseModifierItemRow = {
    id: number | string;
    name: string;
    version: number;
    updated_at: string;
    is_deleted: boolean;
};

const TABLE = "modifier_items";

export const modifierItemsRepo = {
    async listActive() {
        const col = database.get<ModifierItems>(TABLE);
        return col.query(Q.where("is_deleted", false)).fetch();
    },

    async upsertManyFromSupabase(rows: SupabaseModifierItemRow[]) {
        await batchUpsertByRemoteId<ModifierItems>(database, TABLE, rows as any, (rec, row) => {
            (rec as any).remoteId = toId(row.id);
            (rec as any).name = row.name ?? "";

            (rec as any).version = Number(row.version ?? 1);
            (rec as any).updatedAt = toEpochMs(row.updated_at);
            (rec as any).isDeleted = Boolean(row.is_deleted);
        });
    }
};