import { Q } from "@nozbe/watermelondb";
import { database } from "../db/watermelon/database";
import ModifierRelations from "../db/watermelon/models/ModifierRelations";
import { batchUpsertByRemoteId, toEpochMs, toId } from "./wm";

export type SupabaseModifierRelationRow = {
    id: number | string;
    modifier: number | string;
    modifier_set: number | string;
    version: number;
    updated_at: string;
    is_deleted: boolean;
};

const TABLE = "modifier_relations";

export const modifierRelationsRepo = {
    async listByModifierSet(modifierSetId: string) {
        const col = database.get<ModifierRelations>(TABLE);
        return col
            .query(Q.where("modifier_set", modifierSetId), Q.where("is_deleted", false))
            .fetch();
    },

    async upsertManyFromSupabase(rows: SupabaseModifierRelationRow[]) {
        await batchUpsertByRemoteId<ModifierRelations>(database, TABLE, rows as any, (rec, row) => {
            (rec as any).remoteId = toId(row.id);
            (rec as any).modifierId = toId(row.modifier);
            (rec as any).modifierSetId = toId(row.modifier_set);

            (rec as any).version = Number(row.version ?? 1);
            (rec as any).updatedAt = toEpochMs(row.updated_at);
            (rec as any).isDeleted = Boolean(row.is_deleted);
        });
    }
};