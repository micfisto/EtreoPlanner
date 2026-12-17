import { Mood } from '../dto/Enums';
import { Lang } from './i18n';

export const taskCompletionModalI18n = {
    stepDurationTitle: {
        ru: 'Сколько времени ушло на задачу?',
        en: 'How much time did this task take?',
    },
    stepMoodTitle: {
        ru: 'Что чувствуешь после завершения задачи?',
        en: 'How do you feel after completing the task?',
    },
    moods: {
        [Mood.Angry]: { ru: 'Злость', en: 'Angry' },
        [Mood.Sad]: { ru: 'Грусть', en: 'Sad' },
        [Mood.Tired]: { ru: 'Усталость', en: 'Tired' },
        [Mood.Stressed]: { ru: 'Напряжение', en: 'Stressed' },
        [Mood.Neutral]: { ru: 'Нейтрально', en: 'Neutral' },
        [Mood.Calm]: { ru: 'Спокойствие', en: 'Calm' },
        [Mood.Happy]: { ru: 'Радость', en: 'Happy' },
        [Mood.Satisfied]: { ru: 'Удовлетворённость', en: 'Satisfied' },
        [Mood.Proud]: { ru: 'Гордость', en: 'Proud' },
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
