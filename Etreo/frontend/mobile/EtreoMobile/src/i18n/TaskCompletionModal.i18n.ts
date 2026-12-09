import { Mood } from '../dto/Enums';
import { Lang } from './i18n';

export const taskCompletionModalI18n = {
    stepDurationTitle: {
        ru: 'Сколько времени ушло на задачу?',
        en: 'How much time did this task take?',
    },
    stepMoodTitle: {
        ru: 'Как ты себя чувствуешь после завершения?',
        en: 'How do you feel after finishing?',
    },
    moods: {
        [Mood.Angry]: { ru: 'Злой', en: 'Angry' },
        [Mood.Sad]: { ru: 'Грустный', en: 'Sad' },
        [Mood.Tired]: { ru: 'Уставший', en: 'Tired' },
        [Mood.Stressed]: { ru: 'Напряжённый', en: 'Stressed' },
        [Mood.Neutral]: { ru: 'Нейтральный', en: 'Neutral' },
        [Mood.Calm]: { ru: 'Спокойный', en: 'Calm' },
        [Mood.Happy]: { ru: 'Радостный', en: 'Happy' },
        [Mood.Satisfied]: { ru: 'Удовлетворённый', en: 'Satisfied' },
        [Mood.Proud]: { ru: 'Гордый', en: 'Proud' },
    } satisfies Record<Mood, Record<Lang, string>>,
    actions: {
        skip: { ru: 'Пропустить', en: 'Skip' },
        continue: { ru: 'Продолжить', en: 'Continue' },
        save: { ru: 'Сохранить', en: 'Save' },
        back: { ru: 'Назад', en: 'Back' },
        close: { ru: 'Закрыть', en: 'Close' },
    },
    hoursShort: {
        ru: 'ч',
        en: 'h',
    },
    minutesShort: {
        ru: 'мин',
        en: 'min',
    },
};
