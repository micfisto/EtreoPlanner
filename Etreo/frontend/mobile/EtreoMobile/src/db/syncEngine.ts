import {
    applyServerEvent,
    applyServerPlannedTask,
    applyServerReminder,
    purgeEvent,
    purgePlannedTask,
    purgeReminder,
    refreshEntitySyncStatus,
} from './agendaRepository';
import {
    completeOperation,
    getPendingOperations,
    getQueueItemById,
    QueueEntityType,
    recordAttempt,
    retryFailedOperations,
    SyncQueueItem,
} from './syncQueue';
import { ApiError } from '../api/client';
import {
    apiCompleteTask,
    apiCreateEvent,
    apiCreateReminder,
    apiCreateTask,
    apiDeleteEvent,
    apiDeleteReminder,
    apiDeleteTask,
    apiReopenTask,
    apiUpdateEvent,
    apiUpdateReminder,
    apiUpdateTask,
} from '../api/agendaApi';
import { EventRequestDto } from '../dto/Event.dto';
import {
    CompletionDetailsDto,
    PlannedTaskRequestDto,
    UpdatePlannedTaskDto,
} from '../dto/PlannedTask.dto';
import { ReminderRequestDto } from '../dto/Reminder.dto';

const MAX_RETRIES = 5;
const BASE_BACKOFF_MS = 30_000;
const FLUSH_BATCH_SIZE = 100;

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

function isUnauthorized(error: unknown): boolean {
    return error instanceof ApiError && error.status === 401;
}


async function processItem(item: SyncQueueItem): Promise<string | null> {
    switch (item.entityType) {
        case 'task': {
            if (item.operation === 'create') {
                const resp = await apiCreateTask(
                    JSON.parse(item.payload ?? '{}') as PlannedTaskRequestDto
                );
                await applyServerPlannedTask(resp, item.entityId);
                return resp.id;
            }
            if (item.operation === 'update') {
                const resp = await apiUpdateTask(
                    item.entityId,
                    JSON.parse(item.payload ?? '{}') as UpdatePlannedTaskDto
                );
                await applyServerPlannedTask(resp, item.entityId);
                return resp.id;
            }
            if (item.operation === 'complete') {
                const resp = await apiCompleteTask(
                    item.entityId,
                    JSON.parse(item.payload ?? '{}') as CompletionDetailsDto
                );
                await applyServerPlannedTask(resp, item.entityId);
                return resp.id;
            }
            if (item.operation === 'reopen') {
                const resp = await apiReopenTask(item.entityId);
                await applyServerPlannedTask(resp, item.entityId);
                return resp.id;
            }
            await apiDeleteTask(item.entityId);
            await purgePlannedTask(item.entityId);
            return null;
        }
        case 'event': {
            if (item.operation === 'create') {
                const resp = await apiCreateEvent(
                    JSON.parse(item.payload ?? '{}') as EventRequestDto
                );
                await applyServerEvent(resp, item.entityId);
                return resp.id;
            }
            if (item.operation === 'update') {
                const resp = await apiUpdateEvent(
                    item.entityId,
                    JSON.parse(item.payload ?? '{}') as EventRequestDto
                );
                await applyServerEvent(resp, item.entityId);
                return resp.id;
            }
            await apiDeleteEvent(item.entityId);
            await purgeEvent(item.entityId);
            return null;
        }
        case 'reminder': {
            if (item.operation === 'create') {
                const resp = await apiCreateReminder(
                    JSON.parse(item.payload ?? '{}') as ReminderRequestDto
                );
                await applyServerReminder(resp, item.entityId);
                return resp.id;
            }
            if (item.operation === 'update') {
                const resp = await apiUpdateReminder(
                    item.entityId,
                    JSON.parse(item.payload ?? '{}') as ReminderRequestDto
                );
                await applyServerReminder(resp, item.entityId);
                return resp.id;
            }
            await apiDeleteReminder(item.entityId);
            await purgeReminder(item.entityId);
            return null;
        }
    }
}

async function refreshStatusSafe(
    entityType: QueueEntityType,
    entityId: string
): Promise<void> {
    try {
        await refreshEntitySyncStatus(entityType, entityId);
    } catch (error) {
        console.warn('Failed to refresh entity sync status', error);
    }
}

async function doFlush(): Promise<FlushResult> {
    // failed-операции получают новый шанс при каждом запуске синхронизации
    await retryFailedOperations();

    let processed = 0;
    let failed = 0;
    let stoppedEarly = false;

    // обрабатываем очередь батчами, пока есть доступные операции
    while (!stoppedEarly) {
        const items = await getPendingOperations(FLUSH_BATCH_SIZE);
        if (items.length === 0) break;

        for (const snapshot of items) {
            // entityId мог быть remap'нут предыдущей create-операцией —
            // читаем актуальное состояние операции из очереди
            const item = await getQueueItemById(snapshot.id);
            if (!item || item.status !== 'pending') continue;

            try {
                const resolvedId = await processItem(item);
                await completeOperation(item.id);
                processed += 1;
                if (resolvedId) {
                    await refreshStatusSafe(item.entityType, resolvedId);
                }
            } catch (error) {
                const retryCount = item.retryCount + 1;
                const message = error instanceof Error ? error.message : String(error);
                const permanent = isPermanentError(error) || retryCount >= MAX_RETRIES;

                await recordAttempt(
                    item.id,
                    message,
                    retryCount,
                    permanent
                        ? null
                        : new Date(
                              Date.now() + BASE_BACKOFF_MS * 2 ** (retryCount - 1)
                          ).toISOString(),
                    permanent
                );
                failed += 1;

                // операция осталась в очереди — отражаем это в syncStatus сущности
                await refreshStatusSafe(item.entityType, item.entityId);

                if (isNetworkError(error) || isUnauthorized(error)) {
                    // нет сети или сессия истекла — остальные запросы тоже упадут
                    stoppedEarly = true;
                    break;
                }
            }
        }
    }

    return { processed, failed, stoppedEarly };
}

let activeFlush: Promise<FlushResult> | null = null;

export function flushSyncQueue(): Promise<FlushResult> {
    if (!activeFlush) {
        activeFlush = doFlush().finally(() => {
            activeFlush = null;
        });
    }
    return activeFlush;
}
