import { Q } from "@nozbe/watermelondb";
import { database } from "../db/watermelon/database";
import MenuSnapshot from "../db/watermelon/models/MenuSnapshot";
import { batchUpsertByRemoteId, toEpochMs, toId } from "./wm";

export type SupabaseMenuSnapshotRow = {
    id: number | string;
    location_id: number | string;
    menu_version: number | null;
    menu_hash: string | null;
    updated_at: string | null;
};

const TABLE = "menu_snapshot";

export const menuSnapshotRepo = {
    async getByLocation(locationId: string) {
        const col = database.get<MenuSnapshot>(TABLE);
        const rows = await col.query(Q.where("location_id", locationId)).fetch();
        return rows[0] ?? null;
    },

    async upsertManyFromSupabase(rows: SupabaseMenuSnapshotRow[]) {
        await batchUpsertByRemoteId<MenuSnapshot>(database, TABLE, rows as any, (rec, row) => {
            (rec as any).remoteId = toId(row.id);
            (rec as any).locationId = toId(row.location_id);

            (rec as any).menuVersion = row.menu_version ?? null;
            (rec as any).menuHash = row.menu_hash ?? null;

            (rec as any).updatedAt = row.updated_at ? toEpochMs(row.updated_at) : null;
        });
    }
};