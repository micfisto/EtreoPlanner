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

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    login TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    userRole TEXT NOT NULL DEFAULT 'User',
    status TEXT NOT NULL DEFAULT 'Active',
    deactivatedAt TEXT,
    createdAt TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_planned_tasks_deadline ON planned_tasks(deadline);
CREATE INDEX IF NOT EXISTS idx_planned_tasks_sync ON planned_tasks(syncStatus);
CREATE INDEX IF NOT EXISTS idx_events_startAt ON events(startAt);
CREATE INDEX IF NOT EXISTS idx_events_sync ON events(syncStatus);
CREATE INDEX IF NOT EXISTS idx_reminders_remindAt ON reminders(remindAt);
CREATE INDEX IF NOT EXISTS idx_reminders_sync ON reminders(syncStatus);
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
    await migrateUsersStatus(db);
    await migrateUsersConstraints(db);
    await db.execAsync(`DROP TABLE IF EXISTS sync_queue`);
}

async function migrateUsersConstraints(db: SQLite.SQLiteDatabase): Promise<void> {
    const indexes = await db.getAllAsync<{ name: string; unique: number }>(
        `PRAGMA index_list('users')`
    );
    const uniqueColumns = new Set<string>();
    for (const index of indexes.filter((i) => i.unique === 1)) {
        const cols = await db.getAllAsync<{ name: string }>(
            `PRAGMA index_info('${index.name}')`
        );
        for (const col of cols) uniqueColumns.add(col.name);
    }
    if (uniqueColumns.has('login') && uniqueColumns.has('email')) return;

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS users_new (
            id TEXT PRIMARY KEY,
            login TEXT NOT NULL UNIQUE,
            username TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            passwordHash TEXT NOT NULL,
            userRole TEXT NOT NULL DEFAULT 'User',
            status TEXT NOT NULL DEFAULT 'Active',
            deactivatedAt TEXT,
            createdAt TEXT NOT NULL
        );
        INSERT OR IGNORE INTO users_new
            (id, login, username, email, passwordHash, userRole, status, deactivatedAt, createdAt)
        SELECT id, login, username, email, passwordHash, userRole,
               COALESCE(status, 'Active'), deactivatedAt, createdAt FROM users;
        DROP TABLE users;
        ALTER TABLE users_new RENAME TO users;
    `);
}

async function migrateUsersStatus(db: SQLite.SQLiteDatabase): Promise<void> {
    const columns = await db.getAllAsync<{ name: string }>(
        `PRAGMA table_info(users)`
    );
    if (!columns.some((c) => c.name === 'status')) {
        await db.execAsync(
            `ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'Active'`
        );
    }
    if (!columns.some((c) => c.name === 'deactivatedAt')) {
        await db.execAsync(`ALTER TABLE users ADD COLUMN deactivatedAt TEXT`);
    }
}

export async function resetDatabase(): Promise<void> {
    const db = await getDatabase();
    await db.execAsync(`
        DELETE FROM planned_tasks;
        DELETE FROM events;
        DELETE FROM reminders;
        DELETE FROM users;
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
