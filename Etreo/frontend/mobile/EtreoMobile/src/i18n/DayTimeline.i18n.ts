import { TaskPriority } from '../dto/Enums';
import { Lang, LocalizedText } from './i18n';

export const dayTimelineI18n = {
    breakPrefix: {
        ru: 'Перерыв',
        en: 'Break',
    },
    addHereAction: {
        ru: 'Добавить сюда?',
        en: 'Add here?',
    },
    hourShort: {
        ru: 'ч',
        en: 'h',
    },
    minuteShort: {
        ru: 'мин',
        en: 'min',
    },
    priorityLabel: {
        ru: 'Приоритет',
        en: 'Priority',
    },
    priorities: {
        [TaskPriority.UrgentImportant]: {
            ru: 'Срочно и важно',
            en: 'Urgent & Important',
        },
        [TaskPriority.UrgentNotImportant]: {
            ru: 'Срочно, не важно',
            en: 'Urgent, not important',
        },
        [TaskPriority.NotUrgentImportant]: {
            ru: 'Важно, не срочно',
            en: 'Important, not urgent',
        },
        [TaskPriority.NotUrgentNotImportant]: {
            ru: 'Не срочно и не важно',
            en: 'Neither urgent nor important',
        },
    },
    deadlineToday: {
        ru: 'Дедлайн сегодня',
        en: 'Deadline today',
    },
    allDayEventsTitle: {
        ru: { one: 'Событие', other: 'События' },
        en: { one: 'Event', other: 'Events' },
    },
    allDayTasksTitle: {
        ru: { one: 'Задача', other: 'Задачи' },
        en: { one: 'Task', other: 'Tasks' },
    },
} satisfies Record<string, unknown>;

export function tr(text: LocalizedText, lang: Lang = 'ru'): string {
    return text[lang];
}