import * as SQLite from 'expo-sqlite';

const DB_NAME = 'etreo.db';

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS planned_tasks (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    deadline TEXT,
    startAt TEXT,
    estimatedDuration TEXT,
    status TEXT NOT NULL,
    priority TEXT NOT NULL,
    actualDuration TEXT,
    mood TEXT,
    iconCode TEXT,
    colorCode TEXT,
    syncStatus TEXT NOT NULL DEFAULT 'synced',
    localVersion INTEGER NOT NULL DEFAULT 1,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    deletedAt TEXT
);

CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    title TEXT NOT NULL,
    startAt TEXT NOT NULL,
    endAt TEXT,
    duration TEXT,
    location TEXT,
    description TEXT,
    iconCode TEXT,
    colorCode TEXT,
    syncStatus TEXT NOT NULL DEFAULT 'synced',
    localVersion INTEGER NOT NULL DEFAULT 1,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    deletedAt TEXT
);

CREATE TABLE IF NOT EXISTS reminders (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    remindAt TEXT NOT NULL,
    iconCode TEXT,
    colorCode TEXT,
    syncStatus TEXT NOT NULL DEFAULT 'synced',
    localVersion INTEGER NOT NULL DEFAULT 1,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    deletedAt TEXT
);

CREATE TABLE IF NOT EXISTS sync_queue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entityType TEXT NOT NULL,
    entityId TEXT NOT NULL,
    operation TEXT NOT NULL,
    payload TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    retryCount INTEGER NOT NULL DEFAULT 0,
    lastError TEXT,
    nextAttemptAt TEXT,
    createdAt TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_planned_tasks_deadline ON planned_tasks(deadline);
CREATE INDEX IF NOT EXISTS idx_planned_tasks_sync ON planned_tasks(syncStatus);
CREATE INDEX IF NOT EXISTS idx_events_startAt ON events(startAt);
CREATE INDEX IF NOT EXISTS idx_events_sync ON events(syncStatus);
CREATE INDEX IF NOT EXISTS idx_reminders_remindAt ON reminders(remindAt);
CREATE INDEX IF NOT EXISTS idx_reminders_sync ON reminders(syncStatus);
CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON sync_queue(status, nextAttemptAt);
CREATE INDEX IF NOT EXISTS idx_sync_queue_entity ON sync_queue(entityType, entityId);
`;

async function migrateSchema(db: SQLite.SQLiteDatabase): Promise<void> {
    const columns = await db.getAllAsync<{ name: string }>(
        `PRAGMA table_info(planned_tasks)`
    );
    if (!columns.some((c) => c.name === 'startAt')) {
        await db.execAsync(`ALTER TABLE planned_tasks ADD COLUMN startAt TEXT`);
    }
    await db.execAsync(
        `CREATE INDEX IF NOT EXISTS idx_planned_tasks_startAt ON planned_tasks(startAt)`
    );
}

export async function resetDatabase(): Promise<void> {
    const db = await getDatabase();
    await db.execAsync(`
        DELETE FROM planned_tasks;
        DELETE FROM events;
        DELETE FROM reminders;
        DELETE FROM sync_queue;
    `);
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
    if (!dbPromise) {
        dbPromise = (async () => {
            const db = await SQLite.openDatabaseAsync(DB_NAME);
            await db.execAsync(SCHEMA);
            await migrateSchema(db);
            return db;
        })();
    }
    return dbPromise;
}
