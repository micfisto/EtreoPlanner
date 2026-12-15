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
        ru: { one: 'Событие', few: 'События', many: 'Событий', other: 'События' },
        en: { one: 'Event', other: 'Events' },
    },
    allDayTasksTitle: {
        ru: { one: 'Задача', few: 'Задачи', many: 'Задач', other: 'Задачи' },
        en: { one: 'Task', other: 'Tasks' },
    },
} satisfies Record<string, unknown>;

export type PluralKey = 'one' | 'few' | 'many' | 'other';

export function pluralKey(count: number, lang: Lang): PluralKey {
    if (lang !== 'ru') {
        return count === 1 ? 'one' : 'other';
    }
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return 'one';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'few';
    return 'many';
}

export function trPlural(
    forms: Record<Lang, Partial<Record<PluralKey, string>>>,
    count: number,
    lang: Lang = 'ru'
): string {
    const localized = forms[lang];
    const key = pluralKey(count, lang);
    return localized[key] ?? localized.other ?? localized.one ?? '';
}

export function tr(text: LocalizedText, lang: Lang = 'ru'): string {
    return text[lang];
}