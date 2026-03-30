import { Q } from "@nozbe/watermelondb";
import { database } from "../db/watermelon/database";
import ModifierSets from "../db/watermelon/models/ModifierSets";
import { batchUpsertByRemoteId, toEpochMs, toId } from "./wm";

export type SupabaseModifierSetRow = {
    id: number | string;
    name: string;
    min: number | null;
    max: number | null;
    version: number;
    updated_at: string;
    is_deleted: boolean;
};

const TABLE = "modifier_sets";

export const modifierSetsRepo = {
    async listActive() {
        const col = database.get<ModifierSets>(TABLE);
        return col.query(Q.where("is_deleted", false)).fetch();
    },

    async upsertManyFromSupabase(rows: SupabaseModifierSetRow[]) {
        await batchUpsertByRemoteId<ModifierSets>(database, TABLE, rows as any, (rec, row) => {
            (rec as any).remoteId = toId(row.id);
            (rec as any).name = row.name ?? "";

            (rec as any).min = row.min ?? null;
            (rec as any).max = row.max ?? null;

            (rec as any).version = Number(row.version ?? 1);
            (rec as any).updatedAt = toEpochMs(row.updated_at);
            (rec as any).isDeleted = Boolean(row.is_deleted);
        });
    }
};