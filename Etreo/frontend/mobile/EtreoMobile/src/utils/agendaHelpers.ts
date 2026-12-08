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

export function parseTimeSpanToMinutes(timeSpan: TimeSpanString | null): number | null {
    if (!timeSpan) return null;
    const [daysPart, timePart] = timeSpan.includes('.') ? timeSpan.split('.') : ['0', timeSpan];
    const [hours = 0, minutes = 0] = timePart.split(':').map(Number);
    return Number(daysPart) * 24 * 60 + hours * 60 + minutes;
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

export function isAllDayAgendaItem(item: AgendaItem): boolean {
    if (item.kind === 'Task') {
        return !item.data.deadline;
    }
    if (item.kind === 'Event') {
        return !item.data.endAt;
    }
    return false;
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

    for (const task of unscheduledTasks) {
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
            tasks: [] as PlannedTaskResponseDto[],
        };
    }

    const dayItems = items.filter((item) => {
        switch (item.kind) {
            case 'Event':
                return isSameIsoDay(item.data.startAt, selectedDate);
            case 'Task':
                return isSameIsoDay(item.data.deadline, selectedDate);
            case 'Reminder':
                return isSameIsoDay(item.data.remindAt, selectedDate);
        }
    });

    const unscheduledTasks = isSameCalendarDay(selectedDate, new Date())
        ? items
            .filter(
                (item): item is Extract<AgendaItem, { kind: 'Task' }> =>
                    item.kind === 'Task' && !item.data.deadline
            )
            .map((item) => item.data)
        : [];

    const events = dayItems.filter(
        (item): item is Extract<AgendaItem, { kind: 'Event' }> => item.kind === 'Event'
    );
    const tasks = dayItems.filter(
        (item): item is Extract<AgendaItem, { kind: 'Task' }> => item.kind === 'Task'
    );

    const veryHighTasks = tasks.filter(
        (task) =>
            task.data.status === PlannedTaskStatus.Active &&
            task.data.priority === TaskPriority.UrgentImportant
    );
    const highTasks = tasks.filter(
        (task) =>
            task.data.status === PlannedTaskStatus.Active &&
            task.data.priority === TaskPriority.NotUrgentImportant
    );

    let sliderItems: HighlightCardItem[] = [];
    if (events.length > 0 || veryHighTasks.length > 0) {
        sliderItems = [
            ...events.map((event) => ({ kind: 'Event' as const, data: event.data })),
            ...veryHighTasks.map((task) => ({ kind: 'Task' as const, data: task.data })),
        ];
    } else if (highTasks.length > 0) {
        sliderItems = highTasks.map((task) => ({ kind: 'Task' as const, data: task.data }));
    }

    return {
        isEmpty: dayItems.length === 0 && unscheduledTasks.length === 0,
        sliderItems,
        scheduledItems: dayItems,
        unscheduledTasks,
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