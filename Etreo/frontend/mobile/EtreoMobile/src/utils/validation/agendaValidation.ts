import {Lang, LocalizedText} from '../../i18n/i18n';
import {agendaValidationErrors} from '../../i18n/AgendaValidation.i18n';

export const AGENDA_LIMITS = {
    maxTitleLength: 80,
    maxDescriptionLength: 400,
    maxLocationLength: 100,
    minCodeLength: 2,
    maxCodeLength: 50,
    hexCodeLength: 7,
} as const;

const ICON_CODE_REGEX = /^[a-z0-9-_]+$/;
const HEX_CODE_REGEX = /^#[0-9A-Fa-f]{6}$/;

type CodeErrorMessages = {
    tooShort?: LocalizedText;
    tooLong?: LocalizedText;
    invalidLength?: LocalizedText;
    invalid: LocalizedText;
};

const agendaErrors = agendaValidationErrors;

function t(message: LocalizedText, lang: Lang): string {
    return message[lang];
}

function validateTitle(title: string | null | undefined, lang: Lang): string | undefined {
    const trimmed = (title ?? '').trim();

    if (!trimmed)
        return t(agendaErrors.title.required, lang);

    if (trimmed.length > AGENDA_LIMITS.maxTitleLength)
        return t(agendaErrors.title.maxLength, lang);

    return undefined;
}

function validateDescription(description: string | null | undefined, lang: Lang): string | undefined {
    const trimmed = (description ?? '').trim();

    if (!trimmed)
        return undefined;

    if (trimmed.length > AGENDA_LIMITS.maxDescriptionLength)
        return t(agendaErrors.description.maxLength, lang);

    return undefined;
}

function validateLocation(location: string | null | undefined, lang: Lang): string | undefined {
    const trimmed = (location ?? '').trim();

    if (!trimmed)
        return undefined;

    if (trimmed.length > AGENDA_LIMITS.maxLocationLength)
        return t(agendaErrors.location.maxLength, lang);

    return undefined;
}

function isValidDateValue(value: string | null | undefined): value is string {
    if (!value)
        return false;
    const time = new Date(value).getTime();
    return !Number.isNaN(time);
}

function validateRequiredDate(value: string | null | undefined, lang: Lang): string | undefined {
    if (!value || !value.trim())
        return t(agendaErrors.date.required, lang);

    if (!isValidDateValue(value))
        return t(agendaErrors.date.invalid, lang);

    return undefined;
}

function parseTimeSpanToMinutes(timeSpan: string): number | null {
    const match = /^(?:(\d+)\.)?(\d{1,3}):(\d{1,2})(?::(\d{1,2}))?$/.exec(timeSpan.trim());
    if (!match)
        return null;

    const [, days = '0', hours, minutes, seconds = '0'] = match;
    const totalMinutes =
        Number(days) * 24 * 60 + Number(hours) * 60 + Number(minutes) + Number(seconds) / 60;

    return Number.isFinite(totalMinutes) ? totalMinutes : null;
}

function validateDuration(duration: string | null | undefined, lang: Lang): string | undefined {
    if (!duration || !duration.trim())
        return undefined;

    const minutes = parseTimeSpanToMinutes(duration);

    if (minutes === null)
        return t(agendaErrors.duration.invalid, lang);

    if (minutes < 0)
        return t(agendaErrors.duration.negative, lang);

    return undefined;
}

function validateCode(
    code: string | null | undefined,
    lang: Lang,
    regex: RegExp,
    maxLength: number,
    messages: CodeErrorMessages,
    minLength?: number
): string | undefined {
    const trimmed = (code ?? '').trim().toLowerCase();

    if (!trimmed)
        return undefined;

    if (minLength !== undefined && trimmed.length < minLength) {
        const msg = messages.tooShort ?? messages.invalidLength;
        if (msg) return t(msg, lang);
    }

    if (trimmed.length > maxLength) {
        const msg = messages.tooLong ?? messages.invalidLength;
        if (msg) return t(msg, lang);
    }

    if (!regex.test(trimmed))
        return t(messages.invalid, lang);

    return undefined;
}

export interface PlannedTaskFormValues {
    title: string;
    description: string | null;
    deadline: string | null;
    startAt: string | null;
    estimatedDuration: string | null;
    iconCode: string | null;
    colorCode: string | null;
}

export type PlannedTaskFormErrors = Partial<Record<keyof PlannedTaskFormValues, string>>;

export function validatePlannedTask(
    values: PlannedTaskFormValues,
    lang: Lang = 'ru'
): PlannedTaskFormErrors {
    const errors: PlannedTaskFormErrors = {};

    const titleErr = validateTitle(values.title, lang);
    if (titleErr) errors.title = titleErr;

    const descriptionErr = validateDescription(values.description, lang);
    if (descriptionErr) errors.description = descriptionErr;

    if (values.deadline && values.deadline.trim()) {
        const deadlineErr = validateRequiredDate(values.deadline, lang);
        if (deadlineErr) errors.deadline = deadlineErr;
    }

    if (values.startAt && values.startAt.trim()) {
        const startAtErr = validateRequiredDate(values.startAt, lang);
        if (startAtErr) errors.startAt = startAtErr;
    }

    const durationErr = validateDuration(values.estimatedDuration, lang);
    if (durationErr) errors.estimatedDuration = durationErr;

    const iconErr = validateCode(
        values.iconCode,
        lang,
        ICON_CODE_REGEX,
        AGENDA_LIMITS.maxCodeLength,
        agendaErrors.iconCode,
        AGENDA_LIMITS.minCodeLength
    );
    if (iconErr) errors.iconCode = iconErr;

    const colorErr = validateCode(
        values.colorCode,
        lang,
        HEX_CODE_REGEX,
        AGENDA_LIMITS.hexCodeLength,
        agendaErrors.colorCode,
        AGENDA_LIMITS.hexCodeLength
    );
    if (colorErr) errors.colorCode = colorErr;

    return errors;
}

export interface EventFormValues {
    title: string;
    startAt: string | null;
    endAt: string | null;
    location: string | null;
    description: string | null;
    iconCode: string | null;
    colorCode: string | null;
}

export type EventFormErrors = Partial<Record<keyof EventFormValues, string>>;

export function validateEvent(
    values: EventFormValues,
    lang: Lang = 'ru'
): EventFormErrors {
    const errors: EventFormErrors = {};

    const titleErr = validateTitle(values.title, lang);
    if (titleErr) errors.title = titleErr;

    const startErr = validateRequiredDate(values.startAt, lang);
    if (startErr) {
        errors.startAt = startErr;
    } else if (values.endAt && values.endAt.trim()) {
        if (!isValidDateValue(values.endAt)) {
            errors.endAt = t(agendaErrors.date.invalid, lang);
        } else if (new Date(values.endAt).getTime() < new Date(values.startAt as string).getTime()) {
            errors.endAt = t(agendaErrors.endAt.beforeStart, lang);
        }
    }

    const locationErr = validateLocation(values.location, lang);
    if (locationErr) errors.location = locationErr;

    const descriptionErr = validateDescription(values.description, lang);
    if (descriptionErr) errors.description = descriptionErr;

    const iconErr = validateCode(
        values.iconCode,
        lang,
        ICON_CODE_REGEX,
        AGENDA_LIMITS.maxCodeLength,
        agendaErrors.iconCode,
        AGENDA_LIMITS.minCodeLength
    );
    if (iconErr) errors.iconCode = iconErr;

    const colorErr = validateCode(
        values.colorCode,
        lang,
        HEX_CODE_REGEX,
        AGENDA_LIMITS.hexCodeLength,
        agendaErrors.colorCode,
        AGENDA_LIMITS.hexCodeLength
    );
    if (colorErr) errors.colorCode = colorErr;

    return errors;
}

export interface ReminderFormValues {
    title: string;
    description: string | null;
    remindAt: string | null;
    iconCode: string | null;
    colorCode: string | null;
}

export type ReminderFormErrors = Partial<Record<keyof ReminderFormValues, string>>;

export function validateReminder(
    values: ReminderFormValues,
    lang: Lang = 'ru'
): ReminderFormErrors {
    const errors: ReminderFormErrors = {};

    const titleErr = validateTitle(values.title, lang);
    if (titleErr) errors.title = titleErr;

    const remindErr = validateRequiredDate(values.remindAt, lang);
    if (remindErr) errors.remindAt = remindErr;

    const descriptionErr = validateDescription(values.description, lang);
    if (descriptionErr) errors.description = descriptionErr;

    const iconErr = validateCode(
        values.iconCode,
        lang,
        ICON_CODE_REGEX,
        AGENDA_LIMITS.maxCodeLength,
        agendaErrors.iconCode,
        AGENDA_LIMITS.minCodeLength
    );
    if (iconErr) errors.iconCode = iconErr;

    const colorErr = validateCode(
        values.colorCode,
        lang,
        HEX_CODE_REGEX,
        AGENDA_LIMITS.hexCodeLength,
        agendaErrors.colorCode,
        AGENDA_LIMITS.hexCodeLength
    );
    if (colorErr) errors.colorCode = colorErr;

    return errors;
}