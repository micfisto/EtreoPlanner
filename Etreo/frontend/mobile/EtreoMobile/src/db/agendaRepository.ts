import { getDatabase } from './database';
import {
    CompletionDetailsDto,
    PlannedTaskRequestDto,
    PlannedTaskResponseDto,
    UpdatePlannedTaskDto,
} from '../dto/PlannedTask.dto';
import { EventRequestDto, EventResponseDto } from '../dto/Event.dto';
import { ReminderRequestDto, ReminderResponseDto } from '../dto/Reminder.dto';
import {
    Mood,
    PlannedTaskStatus,
    TaskPriority,
    TimeSpanString,
} from '../dto/Enums';
import {
    enqueueOperation,
    getOperationsForEntity,
    QueueEntityType,
    remapEntityId,
    removeQueuedOperations,
} from './syncQueue';

export type SyncStatus = 'synced' | 'pending_create' | 'pending_update' | 'pending_delete';

interface SyncFields {
    syncStatus: SyncStatus;
    localVersion: number;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
}

interface PlannedTaskRow extends SyncFields {
    id: string;
    userId: string;
    title: string;
    description: string | null;
    deadline: string | null;
    startAt: string | null;
    estimatedDuration: string | null;
    status: string;
    priority: string;
    actualDuration: string | null;
    mood: string | null;
    iconCode: string | null;
    colorCode: string | null;
}

interface EventRow extends SyncFields {
    id: string;
    userId: string;
    title: string;
    startAt: string;
    endAt: string | null;
    duration: string | null;
    location: string | null;
    description: string | null;
    iconCode: string | null;
    colorCode: string | null;
}

interface ReminderRow extends SyncFields {
    id: string;
    userId: string;
    title: string;
    description: string | null;
    remindAt: string;
    iconCode: string | null;
    colorCode: string | null;
}

function generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

function nowIso(): string {
    return new Date().toISOString();
}

function nextSyncStatus(current: SyncStatus, change: 'create' | 'update' | 'delete'): SyncStatus {
    if (change === 'delete') {
        return current === 'pending_create' ? 'pending_create' : 'pending_delete';
    }
    if (current === 'pending_create') return 'pending_create';
    return change === 'create' ? 'pending_create' : 'pending_update';
}

function eventDurationFromDto(dto: EventRequestDto): TimeSpanString | null {
    if (!dto.endAt) return null;
    const start = new Date(dto.startAt).getTime();
    const end = new Date(dto.endAt).getTime();
    if (Number.isNaN(start) || Number.isNaN(end)) return null;
    const totalMinutes = Math.round((end - start) / 60_000);
    if (totalMinutes <= 0) return null;
    const days = Math.floor(totalMinutes / (24 * 60));
    const remainder = totalMinutes % (24 * 60);
    const hours = Math.floor(remainder / 60);
    const minutes = remainder % 60;
    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    return days > 0 ? `${days}.${hh}:${mm}:00` : `${hh}:${mm}:00`;
}

function rowToTask(row: PlannedTaskRow): PlannedTaskResponseDto {
    return {
        id: row.id,
        userId: row.userId,
        title: row.title,
        description: row.description,
        deadline: row.deadline as PlannedTaskResponseDto['deadline'],
        startAt: row.startAt as PlannedTaskResponseDto['startAt'],
        estimatedDuration: row.estimatedDuration as PlannedTaskResponseDto['estimatedDuration'],
        status: row.status as PlannedTaskStatus,
        priority: row.priority as TaskPriority,
        actualDuration: row.actualDuration as PlannedTaskResponseDto['actualDuration'],
        mood: row.mood as Mood | null,
        iconCode: row.iconCode,
        colorCode: row.colorCode,
    };
}

function rowToEvent(row: EventRow): EventResponseDto {
    return {
        id: row.id,
        userId: row.userId,
        title: row.title,
        startAt: row.startAt as EventResponseDto['startAt'],
        endAt: row.endAt as EventResponseDto['endAt'],
        duration: row.duration as EventResponseDto['duration'],
        location: row.location,
        description: row.description,
        iconCode: row.iconCode,
        colorCode: row.colorCode,
    };
}

function rowToReminder(row: ReminderRow): ReminderResponseDto {
    return {
        id: row.id,
        userId: row.userId,
        title: row.title,
        description: row.description,
        remindAt: row.remindAt as ReminderResponseDto['remindAt'],
        iconCode: row.iconCode,
        colorCode: row.colorCode,
    };
}

const ACTIVE_FILTER = "deletedAt IS NULL";

// ---------- Planned Tasks ----------

export async function listPlannedTasks(): Promise<PlannedTaskResponseDto[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE ${ACTIVE_FILTER} ORDER BY startAt IS NULL, startAt ASC, deadline IS NULL, deadline ASC`
    );
    return rows.map(rowToTask);
}

export async function getPlannedTask(id: string): Promise<PlannedTaskResponseDto | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ? AND ${ACTIVE_FILTER}`,
        [id]
    );
    return row ? rowToTask(row) : null;
}

export async function createPlannedTask(
    dto: PlannedTaskRequestDto,
    userId = ''
): Promise<PlannedTaskResponseDto> {
    const db = await getDatabase();
    const id = generateId();
    const now = nowIso();
    await db.runAsync(
        `INSERT INTO planned_tasks
            (id, userId, title, description, deadline, startAt, estimatedDuration, status, priority,
             actualDuration, mood, iconCode, colorCode, syncStatus, localVersion, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, 'pending_create', 1, ?, ?)`,
        [
            id,
            userId,
            dto.title,
            dto.description,
            dto.deadline,
            dto.startAt,
            dto.estimatedDuration,
            PlannedTaskStatus.Active,
            dto.priority ?? TaskPriority.NotUrgentNotImportant,
            dto.iconCode,
            dto.colorCode,
            now,
            now,
        ]
    );
    await enqueueOperation('task', id, 'create', dto);
    return (await getPlannedTask(id))!;
}

export async function updatePlannedTask(
    id: string,
    dto: UpdatePlannedTaskDto
): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ?`,
        [id]
    );
    if (!existing) return;
    const syncStatus = nextSyncStatus(existing.syncStatus, 'update');
    await db.runAsync(
        `UPDATE planned_tasks SET
            title = ?, description = ?, deadline = ?, startAt = ?, estimatedDuration = ?,
            priority = ?, iconCode = ?, colorCode = ?,
            syncStatus = ?, localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [
            dto.title,
            dto.description,
            dto.deadline,
            dto.startAt,
            dto.estimatedDuration,
            dto.priority ?? TaskPriority.NotUrgentNotImportant,
            dto.iconCode,
            dto.colorCode,
            syncStatus,
            nowIso(),
            id,
        ]
    );
    await enqueueOperation('task', id, 'update', dto);
}

export async function deletePlannedTask(id: string): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ?`,
        [id]
    );
    if (!existing) return;
    if (existing.syncStatus === 'pending_create') {
        await removeQueuedOperations('task', id);
        await db.runAsync(`DELETE FROM planned_tasks WHERE id = ?`, [id]);
        return;
    }
    await db.runAsync(
        `UPDATE planned_tasks SET
            syncStatus = 'pending_delete', deletedAt = ?,
            localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [nowIso(), nowIso(), id]
    );
    await enqueueOperation('task', id, 'delete', null);
}

export async function completePlannedTask(id: string, details: CompletionDetailsDto): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ?`,
        [id]
    );
    if (!existing) return;
    const syncStatus = nextSyncStatus(existing.syncStatus, 'update');
    await db.runAsync(
        `UPDATE planned_tasks SET
            status = ?, actualDuration = ?, mood = ?,
            syncStatus = ?, localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [PlannedTaskStatus.Completed, details.actualDuration, details.mood, syncStatus, nowIso(), id]
    );
    await enqueueOperation('task', id, 'complete', details);
}

export async function reopenPlannedTask(id: string): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ?`,
        [id]
    );
    if (!existing) return;
    const syncStatus = nextSyncStatus(existing.syncStatus, 'update');
    await db.runAsync(
        `UPDATE planned_tasks SET
            status = ?, actualDuration = NULL, mood = NULL,
            syncStatus = ?, localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [PlannedTaskStatus.Active, syncStatus, nowIso(), id]
    );
    await enqueueOperation('task', id, 'reopen', null);
}

// ---------- Events ----------

export async function listEvents(): Promise<EventResponseDto[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<EventRow>(
        `SELECT * FROM events WHERE ${ACTIVE_FILTER} ORDER BY startAt ASC`
    );
    return rows.map(rowToEvent);
}

export async function getEvent(id: string): Promise<EventResponseDto | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<EventRow>(
        `SELECT * FROM events WHERE id = ? AND ${ACTIVE_FILTER}`,
        [id]
    );
    return row ? rowToEvent(row) : null;
}

export async function createEvent(
    dto: EventRequestDto,
    userId = ''
): Promise<EventResponseDto> {
    const db = await getDatabase();
    const id = generateId();
    const now = nowIso();
    await db.runAsync(
        `INSERT INTO events
            (id, userId, title, startAt, endAt, duration, location, description,
             iconCode, colorCode, syncStatus, localVersion, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_create', 1, ?, ?)`,
        [
            id,
            userId,
            dto.title,
            dto.startAt,
            dto.endAt,
            eventDurationFromDto(dto),
            dto.location,
            dto.description,
            dto.iconCode,
            dto.colorCode,
            now,
            now,
        ]
    );
    await enqueueOperation('event', id, 'create', dto);
    return (await getEvent(id))!;
}

export async function updateEvent(id: string, dto: EventRequestDto): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<EventRow>(
        `SELECT * FROM events WHERE id = ?`,
        [id]
    );
    if (!existing) return;
    const syncStatus = nextSyncStatus(existing.syncStatus, 'update');
    await db.runAsync(
        `UPDATE events SET
            title = ?, startAt = ?, endAt = ?, duration = ?, location = ?, description = ?,
            iconCode = ?, colorCode = ?,
            syncStatus = ?, localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [
            dto.title,
            dto.startAt,
            dto.endAt,
            eventDurationFromDto(dto),
            dto.location,
            dto.description,
            dto.iconCode,
            dto.colorCode,
            syncStatus,
            nowIso(),
            id,
        ]
    );
    await enqueueOperation('event', id, 'update', dto);
}

export async function deleteEvent(id: string): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<EventRow>(
        `SELECT * FROM events WHERE id = ?`,
        [id]
    );
    if (!existing) return;
    if (existing.syncStatus === 'pending_create') {
        await removeQueuedOperations('event', id);
        await db.runAsync(`DELETE FROM events WHERE id = ?`, [id]);
        return;
    }
    await db.runAsync(
        `UPDATE events SET
            syncStatus = 'pending_delete', deletedAt = ?,
            localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [nowIso(), nowIso(), id]
    );
    await enqueueOperation('event', id, 'delete', null);
}

// ---------- Reminders ----------

export async function listReminders(): Promise<ReminderResponseDto[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ReminderRow>(
        `SELECT * FROM reminders WHERE ${ACTIVE_FILTER} ORDER BY remindAt ASC`
    );
    return rows.map(rowToReminder);
}

export async function getReminder(id: string): Promise<ReminderResponseDto | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ReminderRow>(
        `SELECT * FROM reminders WHERE id = ? AND ${ACTIVE_FILTER}`,
        [id]
    );
    return row ? rowToReminder(row) : null;
}

export async function createReminder(
    dto: ReminderRequestDto,
    userId = ''
): Promise<ReminderResponseDto> {
    const db = await getDatabase();
    const id = generateId();
    const now = nowIso();
    await db.runAsync(
        `INSERT INTO reminders
            (id, userId, title, description, remindAt, iconCode, colorCode,
             syncStatus, localVersion, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_create', 1, ?, ?)`,
        [
            id,
            userId,
            dto.title,
            dto.description,
            dto.remindAt,
            dto.iconCode,
            dto.colorCode,
            now,
            now,
        ]
    );
    await enqueueOperation('reminder', id, 'create', dto);
    return (await getReminder(id))!;
}

export async function updateReminder(id: string, dto: ReminderRequestDto): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<ReminderRow>(
        `SELECT * FROM reminders WHERE id = ?`,
        [id]
    );
    if (!existing) return;
    const syncStatus = nextSyncStatus(existing.syncStatus, 'update');
    await db.runAsync(
        `UPDATE reminders SET
            title = ?, description = ?, remindAt = ?, iconCode = ?, colorCode = ?,
            syncStatus = ?, localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [
            dto.title,
            dto.description,
            dto.remindAt,
            dto.iconCode,
            dto.colorCode,
            syncStatus,
            nowIso(),
            id,
        ]
    );
    await enqueueOperation('reminder', id, 'update', dto);
}

export async function deleteReminder(id: string): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<ReminderRow>(
        `SELECT * FROM reminders WHERE id = ?`,
        [id]
    );
    if (!existing) return;
    if (existing.syncStatus === 'pending_create') {
        await removeQueuedOperations('reminder', id);
        await db.runAsync(`DELETE FROM reminders WHERE id = ?`, [id]);
        return;
    }
    await db.runAsync(
        `UPDATE reminders SET
            syncStatus = 'pending_delete', deletedAt = ?,
            localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [nowIso(), nowIso(), id]
    );
    await enqueueOperation('reminder', id, 'delete', null);
}

// ---------- Server sync apply ----------

export async function applyServerPlannedTask(
    resp: PlannedTaskResponseDto,
    localId: string
): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
        `UPDATE planned_tasks SET
            id = ?, userId = ?, title = ?, description = ?, deadline = ?, startAt = ?,
            estimatedDuration = ?, status = ?, priority = ?, actualDuration = ?,
            mood = ?, iconCode = ?, colorCode = ?,
            syncStatus = 'synced', deletedAt = NULL,
            localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [
            resp.id,
            resp.userId,
            resp.title,
            resp.description,
            resp.deadline,
            resp.startAt,
            resp.estimatedDuration,
            resp.status,
            resp.priority,
            resp.actualDuration,
            resp.mood,
            resp.iconCode,
            resp.colorCode,
            nowIso(),
            localId,
        ]
    );
    await remapEntityId('task', localId, resp.id);
}

export async function applyServerEvent(
    resp: EventResponseDto,
    localId: string
): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
        `UPDATE events SET
            id = ?, userId = ?, title = ?, startAt = ?, endAt = ?, duration = ?,
            location = ?, description = ?, iconCode = ?, colorCode = ?,
            syncStatus = 'synced', deletedAt = NULL,
            localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [
            resp.id,
            resp.userId,
            resp.title,
            resp.startAt,
            resp.endAt,
            resp.duration,
            resp.location,
            resp.description,
            resp.iconCode,
            resp.colorCode,
            nowIso(),
            localId,
        ]
    );
    await remapEntityId('event', localId, resp.id);
}

export async function applyServerReminder(
    resp: ReminderResponseDto,
    localId: string
): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
        `UPDATE reminders SET
            id = ?, userId = ?, title = ?, description = ?, remindAt = ?,
            iconCode = ?, colorCode = ?,
            syncStatus = 'synced', deletedAt = NULL,
            localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ?`,
        [
            resp.id,
            resp.userId,
            resp.title,
            resp.description,
            resp.remindAt,
            resp.iconCode,
            resp.colorCode,
            nowIso(),
            localId,
        ]
    );
    await remapEntityId('reminder', localId, resp.id);
}

export async function purgePlannedTask(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM planned_tasks WHERE id = ?`, [id]);
}

export async function purgeEvent(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM events WHERE id = ?`, [id]);
}

export async function purgeReminder(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM reminders WHERE id = ?`, [id]);
}

// ---------- Sync helpers ----------

export async function markAsSynced(
    table: 'planned_tasks' | 'events' | 'reminders',
    id: string
): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
        `UPDATE ${table} SET syncStatus = 'synced', localVersion = localVersion + 1 WHERE id = ?`,
        [id]
    );
}

// Пересчитывает syncStatus сущности по оставшимся операциям в очереди.
// Вызывается после обработки каждой операции, чтобы 'synced' не выставлялся
// преждевременно, пока для сущности есть pending-операции.
export async function refreshEntitySyncStatus(
    entityType: QueueEntityType,
    entityId: string
): Promise<void> {
    const db = await getDatabase();
    const table =
        entityType === 'task'
            ? 'planned_tasks'
            : entityType === 'event'
                ? 'events'
                : 'reminders';

    const ops = await getOperationsForEntity(entityType, entityId);
    let syncStatus: SyncStatus = 'synced';
    if (ops.length > 0) {
        if (ops.some((op) => op.operation === 'delete')) {
            syncStatus = 'pending_delete';
        } else if (ops.some((op) => op.operation === 'create')) {
            syncStatus = 'pending_create';
        } else {
            syncStatus = 'pending_update';
        }
    }

    await db.runAsync(
        `UPDATE ${table} SET syncStatus = ? WHERE id = ?`,
        [syncStatus, entityId]
    );
}

export async function getPendingChanges(): Promise<{
    tasks: PlannedTaskResponseDto[];
    events: EventResponseDto[];
    reminders: ReminderResponseDto[];
}> {
    const db = await getDatabase();
    const [tasks, events, reminders] = await Promise.all([
        db.getAllAsync<PlannedTaskRow>(
            `SELECT * FROM planned_tasks WHERE syncStatus != 'synced'`
        ),
        db.getAllAsync<EventRow>(
            `SELECT * FROM events WHERE syncStatus != 'synced'`
        ),
        db.getAllAsync<ReminderRow>(
            `SELECT * FROM reminders WHERE syncStatus != 'synced'`
        ),
    ]);
    return {
        tasks: tasks.map(rowToTask),
        events: events.map(rowToEvent),
        reminders: reminders.map(rowToReminder),
    };
}
