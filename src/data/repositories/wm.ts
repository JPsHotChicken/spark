import { Q, type Database, type Model } from "@nozbe/watermelondb";

/**
 * Watermelon best practice: store Supabase bigint IDs as strings.
 */
export const toId = (v: unknown): string => (v === null || v === undefined ? "" : String(v));

export const toEpochMs = (ts: string | null | undefined): number => {
    if (!ts) return 0;
    const ms = Date.parse(ts);
    return Number.isFinite(ms) ? ms : 0;
};

export async function findByRemoteId<T extends Model>(
    db: Database,
    table: string,
    remoteId: string
): Promise<T | null> {
    const collection = db.get<T>(table);
    const rows = await collection.query(Q.where("remote_id", remoteId)).fetch();
    return rows[0] ?? null;
}

/**
 * Generic upsert pattern for any table that has remote_id.
 * - mapper: sets fields on the record based on incoming row
 */
export async function upsertByRemoteId<T extends Model>(
    db: Database,
    table: string,
    remoteId: string,
    mapper: (record: T) => void
): Promise<void> {
    await db.write(async () => {
        const existing = await findByRemoteId<T>(db, table, remoteId);
        if (existing) {
            await existing.update((r) => mapper(r as T));
            return;
        }
        const collection = db.get<T>(table);
        await collection.create((r) => mapper(r as T));
    });
}

/**
 * Faster bulk apply for sync: prepares creates/updates then batches them.
 * You pass in records and handlers.
 */
export async function batchUpsertByRemoteId<T extends Model>(
    db: Database,
    table: string,
    rows: Array<{ remote_id: string }>,
    mapper: (record: T, row: any) => void
): Promise<void> {
    const collection = db.get<T>(table);

    await db.write(async () => {
        const remoteIds = rows.map((r) => String(r.remote_id));
        const existing = await collection.query(Q.where("remote_id", Q.oneOf(remoteIds))).fetch();

        const existingByRemoteId = new Map<string, T>();
        for (const e of existing) existingByRemoteId.set((e as any).remoteId ?? (e as any).remote_id, e);

        const ops: Model[] = [];

        for (const row of rows) {
            const rid = String(row.remote_id);
            const found = existingByRemoteId.get(rid);

            if (found) {
                ops.push(
                    found.prepareUpdate((r) => {
                        mapper(r as T, row);
                    })
                );
            } else {
                ops.push(
                    collection.prepareCreate((r) => {
                        mapper(r as T, row);
                    })
                );
            }
        }

        if (ops.length) {
            await db.batch(...ops);
        }
    });
}