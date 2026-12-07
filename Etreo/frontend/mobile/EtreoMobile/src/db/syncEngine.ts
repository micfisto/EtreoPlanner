import {
    applyServerEvent,
    applyServerPlannedTask,
    applyServerReminder,
    purgeEvent,
    purgePlannedTask,
    purgeReminder,
} from './agendaRepository';
import {
    completeOperation,
    getPendingOperations,
    recordAttempt,
    SyncQueueItem,
} from './syncQueue';
import { ApiError } from '../api/client';
import {
    apiCreateEvent,
    apiCreateReminder,
    apiCreateTask,
    apiDeleteEvent,
    apiDeleteReminder,
    apiDeleteTask,
    apiUpdateEvent,
    apiUpdateReminder,
    apiUpdateTask,
} from '../api/agendaApi';
import { EventRequestDto } from '../dto/Event.dto';
import {
    PlannedTaskRequestDto,
    UpdatePlannedTaskDto,
} from '../dto/PlannedTask.dto';
import { ReminderRequestDto } from '../dto/Reminder.dto';

const MAX_RETRIES = 5;
const BASE_BACKOFF_MS = 30_000;
const FLUSH_BATCH_SIZE = 100;

// 4xx (кроме 401/408/429) — ошибка запроса, ретраить бессмысленно
const RETRYABLE_CLIENT_STATUSES = new Set([401, 408, 429]);

export interface FlushResult {
    processed: number;
    failed: number;
    stoppedEarly: boolean;
}

function isPermanentError(error: unknown): boolean {
    return (
        error instanceof ApiError &&
        error.status >= 400 &&
        error.status < 500 &&
        !RETRYABLE_CLIENT_STATUSES.has(error.status)
    );
}

function isNetworkError(error: unknown): boolean {
    return !(error instanceof ApiError);
}

async function processItem(item: SyncQueueItem): Promise<void> {
    switch (item.entityType) {
        case 'task': {
            if (item.operation === 'create') {
                const resp = await apiCreateTask(
                    JSON.parse(item.payload ?? '{}') as PlannedTaskRequestDto
                );
                await applyServerPlannedTask(resp, item.entityId);
            } else if (item.operation === 'update') {
                const resp = await apiUpdateTask(
                    item.entityId,
                    JSON.parse(item.payload ?? '{}') as UpdatePlannedTaskDto
                );
                await applyServerPlannedTask(resp, item.entityId);
            } else {
                await apiDeleteTask(item.entityId);
                await purgePlannedTask(item.entityId);
            }
            break;
        }
        case 'event': {
            if (item.operation === 'create') {
                const resp = await apiCreateEvent(
                    JSON.parse(item.payload ?? '{}') as EventRequestDto
                );
                await applyServerEvent(resp, item.entityId);
            } else if (item.operation === 'update') {
                const resp = await apiUpdateEvent(
                    item.entityId,
                    JSON.parse(item.payload ?? '{}') as EventRequestDto
                );
                await applyServerEvent(resp, item.entityId);
            } else {
                await apiDeleteEvent(item.entityId);
                await purgeEvent(item.entityId);
            }
            break;
        }
        case 'reminder': {
            if (item.operation === 'create') {
                const resp = await apiCreateReminder(
                    JSON.parse(item.payload ?? '{}') as ReminderRequestDto
                );
                await applyServerReminder(resp, item.entityId);
            } else if (item.operation === 'update') {
                const resp = await apiUpdateReminder(
                    item.entityId,
                    JSON.parse(item.payload ?? '{}') as ReminderRequestDto
                );
                await applyServerReminder(resp, item.entityId);
            } else {
                await apiDeleteReminder(item.entityId);
                await purgeReminder(item.entityId);
            }
            break;
        }
    }
}

export async function flushSyncQueue(): Promise<FlushResult> {
    const items = await getPendingOperations(FLUSH_BATCH_SIZE);
    let processed = 0;
    let failed = 0;
    let stoppedEarly = false;

    for (const item of items) {
        try {
            await processItem(item);
            await completeOperation(item.id);
            processed += 1;
        } catch (error) {
            const retryCount = item.retryCount + 1;
            const message = error instanceof Error ? error.message : String(error);
            const permanent = isPermanentError(error) || retryCount >= MAX_RETRIES;

            if (permanent) {
                await recordAttempt(item.id, message, retryCount, null, true);
                failed += 1;
                continue;
            }

            const backoffMs = BASE_BACKOFF_MS * 2 ** (retryCount - 1);
            await recordAttempt(
                item.id,
                message,
                retryCount,
                new Date(Date.now() + backoffMs).toISOString(),
                false
            );

            if (isNetworkError(error)) {
                // нет сети — остальные запросы тоже упадут, выходим
                stoppedEarly = true;
                break;
            }
        }
    }

    return { processed, failed, stoppedEarly };
}
