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
import { isActiveTask } from '../utils/agendaHelpers';

type SyncStatus = 'synced';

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

export async function listPlannedTasks(userId: string): Promise<PlannedTaskResponseDto[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE userId = ? AND ${ACTIVE_FILTER} ORDER BY startAt IS NULL, startAt ASC, deadline IS NULL, deadline ASC`,
        [userId]
    );
    return rows.map(rowToTask);
}

export async function getPlannedTask(id: string, userId: string): Promise<PlannedTaskResponseDto | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ? AND userId = ? AND ${ACTIVE_FILTER}`,
        [id, userId]
    );
    return row ? rowToTask(row) : null;
}

export async function createPlannedTask(
    dto: PlannedTaskRequestDto,
    userId: string
): Promise<PlannedTaskResponseDto> {
    const db = await getDatabase();
    const id = generateId();
    const now = nowIso();
    await db.runAsync(
        `INSERT INTO planned_tasks
            (id, userId, title, description, deadline, startAt, estimatedDuration, status, priority,
             actualDuration, mood, iconCode, colorCode, syncStatus, localVersion, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, 'synced', 1, ?, ?)`,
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
    return (await getPlannedTask(id, userId))!;
}

export async function updatePlannedTask(
    id: string,
    userId: string,
    dto: UpdatePlannedTaskDto
): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ? AND userId = ?`,
        [id, userId]
    );
    if (!existing) return;
    await db.runAsync(
        `UPDATE planned_tasks SET
            title = ?, description = ?, deadline = ?, startAt = ?, estimatedDuration = ?,
            priority = ?, iconCode = ?, colorCode = ?,
            syncStatus = 'synced', localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ? AND userId = ?`,
        [
            dto.title,
            dto.description,
            dto.deadline,
            dto.startAt,
            dto.estimatedDuration,
            dto.priority ?? (existing.priority as TaskPriority),
            dto.iconCode,
            dto.colorCode,
            nowIso(),
            id,
            userId,
        ]
    );
}

export async function deletePlannedTask(id: string, userId: string): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ? AND userId = ?`,
        [id, userId]
    );
    if (!existing) return;
    await db.runAsync(`DELETE FROM planned_tasks WHERE id = ? AND userId = ?`, [id, userId]);
}

export async function completePlannedTask(id: string, userId: string, details: CompletionDetailsDto): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ? AND userId = ?`,
        [id, userId]
    );
    if (!existing) return;
    await db.runAsync(
        `UPDATE planned_tasks SET
            status = ?, actualDuration = ?, mood = ?,
            syncStatus = 'synced', localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ? AND userId = ?`,
        [PlannedTaskStatus.Completed, details.actualDuration, details.mood, nowIso(), id, userId]
    );
}

export async function reopenPlannedTask(id: string, userId: string): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ? AND userId = ?`,
        [id, userId]
    );
    if (!existing) return;
    await db.runAsync(
        `UPDATE planned_tasks SET
            status = ?, actualDuration = NULL, mood = NULL,
            syncStatus = 'synced', localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ? AND userId = ?`,
        [PlannedTaskStatus.Active, nowIso(), id, userId]
    );
}

export async function cancelPlannedTask(id: string, userId: string): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<PlannedTaskRow>(
        `SELECT * FROM planned_tasks WHERE id = ? AND userId = ?`,
        [id, userId]
    );
    if (!existing || !isActiveTask(existing.status)) return;
    await db.runAsync(
        `UPDATE planned_tasks SET
            status = ?, actualDuration = NULL, mood = NULL,
            syncStatus = 'synced', localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ? AND userId = ?`,
        [PlannedTaskStatus.Canceled, nowIso(), id, userId]
    );
}

// ---------- Events ----------

export async function listEvents(userId: string): Promise<EventResponseDto[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<EventRow>(
        `SELECT * FROM events WHERE userId = ? AND ${ACTIVE_FILTER} ORDER BY startAt ASC`,
        [userId]
    );
    return rows.map(rowToEvent);
}

export async function getEvent(id: string, userId: string): Promise<EventResponseDto | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<EventRow>(
        `SELECT * FROM events WHERE id = ? AND userId = ? AND ${ACTIVE_FILTER}`,
        [id, userId]
    );
    return row ? rowToEvent(row) : null;
}

export async function createEvent(
    dto: EventRequestDto,
    userId: string
): Promise<EventResponseDto> {
    const db = await getDatabase();
    const id = generateId();
    const now = nowIso();
    await db.runAsync(
        `INSERT INTO events
            (id, userId, title, startAt, endAt, duration, location, description,
             iconCode, colorCode, syncStatus, localVersion, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', 1, ?, ?)`,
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
    return (await getEvent(id, userId))!;
}

export async function updateEvent(id: string, userId: string, dto: EventRequestDto): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<EventRow>(
        `SELECT * FROM events WHERE id = ? AND userId = ?`,
        [id, userId]
    );
    if (!existing) return;
    await db.runAsync(
        `UPDATE events SET
            title = ?, startAt = ?, endAt = ?, duration = ?, location = ?, description = ?,
            iconCode = ?, colorCode = ?,
            syncStatus = 'synced', localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ? AND userId = ?`,
        [
            dto.title,
            dto.startAt,
            dto.endAt,
            eventDurationFromDto(dto),
            dto.location,
            dto.description,
            dto.iconCode,
            dto.colorCode,
            nowIso(),
            id,
            userId,
        ]
    );
}

export async function deleteEvent(id: string, userId: string): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<EventRow>(
        `SELECT * FROM events WHERE id = ? AND userId = ?`,
        [id, userId]
    );
    if (!existing) return;
    await db.runAsync(`DELETE FROM events WHERE id = ? AND userId = ?`, [id, userId]);
}

// ---------- Reminders ----------

export async function listReminders(userId: string): Promise<ReminderResponseDto[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<ReminderRow>(
        `SELECT * FROM reminders WHERE userId = ? AND ${ACTIVE_FILTER} ORDER BY remindAt ASC`,
        [userId]
    );
    return rows.map(rowToReminder);
}

export async function getReminder(id: string, userId: string): Promise<ReminderResponseDto | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ReminderRow>(
        `SELECT * FROM reminders WHERE id = ? AND userId = ? AND ${ACTIVE_FILTER}`,
        [id, userId]
    );
    return row ? rowToReminder(row) : null;
}

export async function createReminder(
    dto: ReminderRequestDto,
    userId: string
): Promise<ReminderResponseDto> {
    const db = await getDatabase();
    const id = generateId();
    const now = nowIso();
    await db.runAsync(
        `INSERT INTO reminders
            (id, userId, title, description, remindAt, iconCode, colorCode,
             syncStatus, localVersion, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', 1, ?, ?)`,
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
    return (await getReminder(id, userId))!;
}

export async function updateReminder(id: string, userId: string, dto: ReminderRequestDto): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<ReminderRow>(
        `SELECT * FROM reminders WHERE id = ? AND userId = ?`,
        [id, userId]
    );
    if (!existing) return;
    await db.runAsync(
        `UPDATE reminders SET
            title = ?, description = ?, remindAt = ?, iconCode = ?, colorCode = ?,
            syncStatus = 'synced', localVersion = localVersion + 1, updatedAt = ?
         WHERE id = ? AND userId = ?`,
        [
            dto.title,
            dto.description,
            dto.remindAt,
            dto.iconCode,
            dto.colorCode,
            nowIso(),
            id,
            userId,
        ]
    );
}

export async function deleteReminder(id: string, userId: string): Promise<void> {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<ReminderRow>(
        `SELECT * FROM reminders WHERE id = ? AND userId = ?`,
        [id, userId]
    );
    if (!existing) return;
    await db.runAsync(`DELETE FROM reminders WHERE id = ? AND userId = ?`, [id, userId]);
}
