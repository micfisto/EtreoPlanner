import { getDatabase } from './database';

export type QueueEntityType = 'task' | 'event' | 'reminder';
export type QueueOperation = 'create' | 'update' | 'delete' | 'complete' | 'reopen';
export type QueueStatus = 'pending' | 'failed';

export interface SyncQueueItem {
    id: number;
    entityType: QueueEntityType;
    entityId: string;
    operation: QueueOperation;
    payload: string | null;
    status: QueueStatus;
    retryCount: number;
    lastError: string | null;
    nextAttemptAt: string | null;
    createdAt: string;
}

interface SyncQueueRow {
    id: number;
    entityType: string;
    entityId: string;
    operation: string;
    payload: string | null;
    status: string;
    retryCount: number;
    lastError: string | null;
    nextAttemptAt: string | null;
    createdAt: string;
}

function rowToItem(row: SyncQueueRow): SyncQueueItem {
    return {
        id: row.id,
        entityType: row.entityType as QueueEntityType,
        entityId: row.entityId,
        operation: row.operation as QueueOperation,
        payload: row.payload,
        status: row.status as QueueStatus,
        retryCount: row.retryCount,
        lastError: row.lastError,
        nextAttemptAt: row.nextAttemptAt,
        createdAt: row.createdAt,
    };
}

export async function enqueueOperation(
    entityType: QueueEntityType,
    entityId: string,
    operation: QueueOperation,
    payload: unknown
): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
        `INSERT INTO sync_queue
            (entityType, entityId, operation, payload, status, retryCount, createdAt)
         VALUES (?, ?, ?, ?, 'pending', 0, ?)`,
        [
            entityType,
            entityId,
            operation,
            payload == null ? null : JSON.stringify(payload),
            new Date().toISOString(),
        ]
    );
}

export async function removeQueuedOperations(
    entityType: QueueEntityType,
    entityId: string
): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
        `DELETE FROM sync_queue WHERE entityType = ? AND entityId = ?`,
        [entityType, entityId]
    );
}

export async function getPendingOperations(limit = 100): Promise<SyncQueueItem[]> {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const rows = await db.getAllAsync<SyncQueueRow>(
        `SELECT * FROM sync_queue
         WHERE status = 'pending'
           AND (nextAttemptAt IS NULL OR nextAttemptAt <= ?)
         ORDER BY id ASC
         LIMIT ?`,
        [now, limit]
    );
    return rows.map(rowToItem);
}

export async function getQueueItemById(id: number): Promise<SyncQueueItem | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<SyncQueueRow>(
        `SELECT * FROM sync_queue WHERE id = ?`,
        [id]
    );
    return row ? rowToItem(row) : null;
}

export async function getOperationsForEntity(
    entityType: QueueEntityType,
    entityId: string
): Promise<SyncQueueItem[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<SyncQueueRow>(
        `SELECT * FROM sync_queue WHERE entityType = ? AND entityId = ? ORDER BY id ASC`,
        [entityType, entityId]
    );
    return rows.map(rowToItem);
}

export async function retryFailedOperations(): Promise<number> {
    const db = await getDatabase();
    const result = await db.runAsync(
        `UPDATE sync_queue SET
            status = 'pending', retryCount = 0, lastError = NULL, nextAttemptAt = NULL
         WHERE status = 'failed'`
    );
    return result.changes;
}

export async function completeOperation(id: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM sync_queue WHERE id = ?`, [id]);
}

export async function recordAttempt(
    id: number,
    error: string,
    retryCount: number,
    nextAttemptAt: string | null,
    permanent: boolean
): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
        `UPDATE sync_queue SET
            status = ?, retryCount = ?, lastError = ?, nextAttemptAt = ?
         WHERE id = ?`,
        [permanent ? 'failed' : 'pending', retryCount, error, nextAttemptAt, id]
    );
}

export async function remapEntityId(
    entityType: QueueEntityType,
    oldId: string,
    newId: string
): Promise<void> {
    if (oldId === newId) return;
    const db = await getDatabase();
    await db.runAsync(
        `UPDATE sync_queue SET entityId = ? WHERE entityType = ? AND entityId = ?`,
        [newId, entityType, oldId]
    );
}

export async function getQueueStats(): Promise<{
    pending: number;
    failed: number;
}> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ pending: number; failed: number }>(
        `SELECT
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
            SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed
         FROM sync_queue`
    );
    return { pending: row?.pending ?? 0, failed: row?.failed ?? 0 };
}
