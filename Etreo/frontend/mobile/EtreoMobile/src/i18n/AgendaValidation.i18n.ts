import {LocalizedText} from './i18n';

export const agendaValidationErrors = {
    title: {
        required: {ru: 'Введите название', en: 'Title is required'},
        maxLength: {
            ru: 'Название не должно превышать 80 символов',
            en: 'Title must not exceed 80 characters',
        },
    },
    description: {
        maxLength: {
            ru: 'Описание не должно превышать 400 символов',
            en: 'Description must not exceed 400 characters',
        },
    },
    location: {
        maxLength: {
            ru: 'Местоположение не должно превышать 100 символов',
            en: 'Location must not exceed 100 characters',
        },
    },
    date: {
        required: {ru: 'Укажите дату и время', en: 'Date and time are required'},
        invalid: {ru: 'Некорректная дата или время', en: 'Invalid date or time'},
    },
    endAt: {
        beforeStart: {
            ru: 'Время окончания не может быть раньше начала',
            en: 'End time cannot be earlier than start time',
        },
    },
    duration: {
        invalid: {ru: 'Некорректная длительность', en: 'Invalid duration'},
        negative: {ru: 'Длительность не может быть отрицательной', en: 'Duration cannot be negative'},
    },
    iconCode: {
        tooShort: {
            ru: 'Код иконки должен содержать не менее 2 символов',
            en: 'Icon code must be at least 2 characters',
        },
        tooLong: {
            ru: 'Код иконки не должен превышать 50 символов',
            en: 'Icon code must not exceed 50 characters',
        },
        invalid: {
            ru: 'Допустимы только строчные буквы, цифры, дефис и подчёркивание',
            en: 'Only lowercase letters, digits, hyphen and underscore are allowed',
        },
    },
    colorCode: {
        invalidLength: {
            ru: 'Код цвета должен содержать 7 символов (например, #FF5733)',
            en: 'Color code must be 7 characters long (e.g., #FF5733)',
        },
        invalid: {
            ru: 'Некорректный HEX-код цвета (формат #RRGGBB)',
            en: 'Invalid HEX color code (#RRGGBB format)',
        },
    },
} satisfies Record<string, Record<string, LocalizedText>>;