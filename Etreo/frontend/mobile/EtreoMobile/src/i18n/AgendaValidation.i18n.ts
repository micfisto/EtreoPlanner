import {LocalizedText} from './i18n';

export const agendaValidationErrors = {
    title: {
        required: {ru: 'Введите название', en: 'Title is required'},
        maxLength: {
            ru: 'Название не должно превышать 200 символов',
            en: 'Title must not exceed 200 characters',
        },
    },
    description: {
        maxLength: {
            ru: 'Описание не должно превышать 800 символов',
            en: 'Description must not exceed 800 characters',
        },
    },
    location: {
        maxLength: {
            ru: 'Местоположение не должно превышать 254 символов',
            en: 'Location must not exceed 254 characters',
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
    code: {
        tooShort: {
            ru: 'Код должен содержать не менее 2 символов',
            en: 'Code must be at least 2 characters',
        },
        tooLong: {
            ru: 'Код не должен превышать 50 символов',
            en: 'Code must not exceed 50 characters',
        },
        invalid: {
            ru: 'Допустимы только строчные буквы, цифры, дефис и подчёркивание',
            en: 'Only lowercase letters, digits, hyphen and underscore are allowed',
        },
    },
} satisfies Record<string, Record<string, LocalizedText>>;
