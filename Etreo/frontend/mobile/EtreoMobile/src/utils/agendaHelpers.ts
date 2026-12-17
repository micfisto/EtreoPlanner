import { AgendaItem } from '../dto/AgendaItem';
import { IsoDateString, PlannedTaskStatus, TaskPriority, TimeSpanString } from '../dto/Enums';
import { EventResponseDto } from '../dto/Event.dto';
import { PlannedTaskResponseDto } from '../dto/PlannedTask.dto';
import { homeScreen } from '../i18n/HomeScreen.i18n';
import { Lang } from '../i18n/i18n';

export type HighlightCardItem =
    | { kind: 'Event'; data: EventResponseDto }
    | { kind: 'Task'; data: PlannedTaskResponseDto };

export function isSameCalendarDay(a: Date, b: Date): boolean {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

export function isSameIsoDay(isoDate: IsoDateString | null, targetDate: Date): boolean {
    if (!isoDate) return false;
    return isSameCalendarDay(new Date(isoDate), targetDate);
}

function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isEventOnDay(event: EventResponseDto, targetDate: Date): boolean {
    const target = startOfDay(targetDate).getTime();
    const start = startOfDay(new Date(event.startAt)).getTime();
    const end = event.endAt
        ? startOfDay(new Date(event.endAt)).getTime()
        : start;
    return start <= target && target <= end;
}

export function parseTimeSpanToMinutes(timeSpan: TimeSpanString | null): number | null {
    if (!timeSpan) return null;
    const [daysPart, timePart] = timeSpan.includes('.') ? timeSpan.split('.') : ['0', timeSpan];
    const [hours = 0, minutes = 0] = timePart.split(':').map(Number);
    return Number(daysPart) * 24 * 60 + hours * 60 + minutes;
}

export function hasTimeOfDay(isoDate: IsoDateString | null): boolean {
    if (!isoDate) return false;
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return false;
    return (
        date.getHours() !== 0 ||
        date.getMinutes() !== 0 ||
        date.getSeconds() !== 0 ||
        date.getMilliseconds() !== 0
    );
}

export function isTimedTask(task: PlannedTaskResponseDto): boolean {
    if (!task.startAt || !hasTimeOfDay(task.startAt)) return false;
    const mins = parseTimeSpanToMinutes(task.estimatedDuration);
    return mins !== null && mins > 0;
}

export function formatDuration(totalMinutes: number | null, lang: Lang): string {
    if (!totalMinutes || totalMinutes <= 0) return '';
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const hourLabel = homeScreen.duration.hourShort[lang];
    const minuteLabel = homeScreen.duration.minuteShort[lang];

    if (hours > 0 && minutes > 0) return `${hours} ${hourLabel} ${minutes} ${minuteLabel}`;
    if (hours > 0) return `${hours} ${hourLabel}`;
    return `${minutes} ${minuteLabel}`;
}

export function formatTimeHHMM(isoDate: IsoDateString, lang: Lang): string {
    const date = new Date(isoDate);
    const locale = lang === 'ru' ? 'ru-RU' : 'en-US';
    return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
}

export function formatShortHm(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

export function formatTimeRangeWithDuration(
    startIso: IsoDateString,
    durationMin: number | null,
    endIso: IsoDateString | null | undefined,
    lang: Lang
): string {
    const startDate = new Date(startIso);
    const startLabel = formatShortHm(startDate);

    let resolvedDuration = durationMin && durationMin > 0 ? durationMin : null;
    let endDate: Date | null = null;

    if (endIso) {
        const parsedEnd = new Date(endIso);
        if (!Number.isNaN(parsedEnd.getTime())) {
            endDate = parsedEnd;
            if (!resolvedDuration) {
                const diff = Math.round((parsedEnd.getTime() - startDate.getTime()) / 60_000);
                if (diff > 0) resolvedDuration = diff;
            }
        }
    } else if (resolvedDuration) {
        endDate = new Date(startDate.getTime() + resolvedDuration * 60_000);
    }

    const durationText = formatDuration(resolvedDuration, lang);

    if (endDate && durationText) {
        return `${startLabel} - ${formatShortHm(endDate)} (${durationText})`;
    }
    if (durationText) {
        return `${startLabel} (${durationText})`;
    }
    return startLabel;
}

export function isAllDayAgendaItem(item: AgendaItem): boolean {
    if (item.kind === 'Task') {
        return !isTimedTask(item.data);
    }
    if (item.kind === 'Event') {
        return !item.data.endAt;
    }
    return false;
}

export function isCompletedTask(status: unknown): boolean {
    if (status === PlannedTaskStatus.Completed || status === 0) return true;
    const normalized = String(status ?? '').trim().toLowerCase();
    return normalized === 'completed' || normalized === '0';
}

export function isCanceledTask(status: unknown): boolean {
    if (status === PlannedTaskStatus.Canceled || status === 1) return true;
    const normalized = String(status ?? '').trim().toLowerCase();
    return normalized === 'canceled' || normalized === 'cancelled' || normalized === '1';
}

export function isActiveTask(status: unknown): boolean {
    if (status === PlannedTaskStatus.Active || status === 2) return true;
    const normalized = String(status ?? '').trim().toLowerCase();
    return normalized === 'active' || normalized === '2';
}

function matchesPriority(actual: unknown, expected: TaskPriority): boolean {
    if (actual === expected) return true;
    const normalizedActual = String(actual ?? '').trim().toLowerCase();
    const normalizedExpected = String(expected).trim().toLowerCase();
    if (normalizedActual === normalizedExpected) return true;

    if (expected === TaskPriority.UrgentImportant && (actual === 0 || normalizedActual === '0')) {
        return true;
    }
    if (expected === TaskPriority.UrgentNotImportant && (actual === 1 || normalizedActual === '1')) {
        return true;
    }
    return false;
}

function isHighlightItemWithoutTime(item: HighlightCardItem): boolean {
    if (item.kind === 'Event') {
        return !item.data.endAt;
    }
    return !isTimedTask(item.data);
}

function getHighlightItemTimestamp(item: HighlightCardItem): number {
    if (item.kind === 'Event') {
        return new Date(item.data.startAt).getTime();
    }
    return item.data.startAt ? new Date(item.data.startAt).getTime() : Number.MAX_SAFE_INTEGER;
}

function sortHighlightItemsByTime(items: HighlightCardItem[]): HighlightCardItem[] {
    return [...items].sort((a, b) => {
        const aNoTime = isHighlightItemWithoutTime(a);
        const bNoTime = isHighlightItemWithoutTime(b);

        if (aNoTime && !bNoTime) return 1;
        if (!aNoTime && bNoTime) return -1;
        if (aNoTime && bNoTime) return 0;

        return getHighlightItemTimestamp(a) - getHighlightItemTimestamp(b);
    });
}

export function splitDayItemsForTimeline(
    scheduledItems: AgendaItem[],
    unscheduledTasks: PlannedTaskResponseDto[]
): {
    timedItems: AgendaItem[];
    allDayItems: AgendaItem[];
} {
    const timedItems: AgendaItem[] = [];
    const allDayItems: AgendaItem[] = [];

    for (const item of scheduledItems) {
        if (isAllDayAgendaItem(item)) {
            allDayItems.push(item);
        } else {
            timedItems.push(item);
        }
    }

    const allDayIds = new Set(allDayItems.map((i) => i.data.id));
    for (const task of unscheduledTasks) {
        if (allDayIds.has(task.id)) continue;
        allDayItems.push({ kind: 'Task', data: task });
    }

    return { timedItems, allDayItems };
}

export function buildDayAgenda(items: AgendaItem[] = [], selectedDate: Date) {
    if (!Array.isArray(items)) {
        return {
            isEmpty: true,
            sliderItems: [] as HighlightCardItem[],
            scheduledItems: [] as AgendaItem[],
            unscheduledTasks: [] as PlannedTaskResponseDto[],
            deadlineFacts: [] as AgendaItem[],
            tasks: [] as PlannedTaskResponseDto[],
        };
    }

    const dayItems = items.filter((item) => {
        switch (item.kind) {
            case 'Event':
                return isEventOnDay(item.data, selectedDate);
            case 'Task':
                return isSameIsoDay(item.data.startAt, selectedDate);
            case 'Reminder':
                return isSameIsoDay(item.data.remindAt, selectedDate);
        }
    });

    const isToday = isSameCalendarDay(selectedDate, new Date());

    const unscheduledTasks = isToday
        ? items
            .filter(
                (item): item is Extract<AgendaItem, { kind: 'Task' }> =>
                    item.kind === 'Task' &&
                    !item.data.startAt &&
                    !item.data.deadline
            )
            .map((item) => item.data)
        : [];

    const events = dayItems.filter(
        (item): item is Extract<AgendaItem, { kind: 'Event' }> => item.kind === 'Event'
    );
    const tasks = dayItems.filter(
        (item): item is Extract<AgendaItem, { kind: 'Task' }> => item.kind === 'Task'
    );

    const scheduledTaskIds = new Set(
        dayItems
            .filter((item) => item.kind === 'Task')
            .map((item) => item.data.id)
    );

    const candidateTasks = [
        ...tasks.map((t) => t.data),
        ...unscheduledTasks,
        ...items
            .filter(
                (item): item is Extract<AgendaItem, { kind: 'Task' }> =>
                    item.kind === 'Task' &&
                    isSameIsoDay(item.data.deadline, selectedDate) &&
                    !scheduledTaskIds.has(item.data.id)
            )
            .map((item) => item.data),
    ].filter((task, index, arr) => arr.findIndex((x) => x.id === task.id) === index);

    const urgentImportantTasks = candidateTasks.filter(
        (task) =>
            isActiveTask(task.status) &&
            matchesPriority(task.priority, TaskPriority.UrgentImportant)
    );
    const urgentNotImportantTasks = candidateTasks.filter(
        (task) =>
            isActiveTask(task.status) &&
            matchesPriority(task.priority, TaskPriority.UrgentNotImportant)
    );

    let sliderItems: HighlightCardItem[] = [];
    if (events.length > 0 || urgentImportantTasks.length > 0) {
        sliderItems = sortHighlightItemsByTime([
            ...events.map((event) => ({ kind: 'Event' as const, data: event.data })),
            ...urgentImportantTasks.map((task) => ({ kind: 'Task' as const, data: task })),
        ]);
    } else if (urgentNotImportantTasks.length > 0) {
        sliderItems = sortHighlightItemsByTime(
            urgentNotImportantTasks.map((task) => ({ kind: 'Task' as const, data: task }))
        );
    }

    const deadlineFacts = items.filter(
        (item): item is Extract<AgendaItem, { kind: 'Task' }> =>
            item.kind === 'Task' && isSameIsoDay(item.data.deadline, selectedDate)
    );

    return {
        isEmpty: dayItems.length === 0 && unscheduledTasks.length === 0 && deadlineFacts.length === 0,
        sliderItems,
        scheduledItems: dayItems,
        unscheduledTasks,
        deadlineFacts,
        tasks: tasks.map((task) => task.data),
    };
}

export function getIsoWeekNumber(date: Date): number {
    const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = utcDate.getUTCDay() || 7;
    utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
    const diffDays = Math.floor((utcDate.getTime() - yearStart.getTime()) / 86_400_000) + 1;
    return Math.ceil(diffDays / 7);
}