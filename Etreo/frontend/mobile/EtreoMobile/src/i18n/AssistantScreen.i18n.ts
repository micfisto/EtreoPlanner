export const assistantScreen = {
    title: { ru: 'Ассистент', en: 'Assistant' },
    subtitle: {
        ru: 'Помогу разобрать дела, нагрузку и большие цели',
        en: 'I can help sort tasks, workload, and big goals',
    },
    placeholder: {
        ru: 'Напиши, что нужно сделать…',
        en: 'Write what you need to do…',
    },
    send: { ru: 'Отправить', en: 'Send' },
    chips: {
        parseTasks: { ru: 'Разобрать список', en: 'Break down list' },
        decomposeCoursework: { ru: 'Курсовая', en: 'Coursework' },
        checkLoad: { ru: 'Нагрузка', en: 'Workload' },
    },
    chipPrompts: {
        parseTasks: {
            ru: 'Разбери мой список задач на конкретные шаги и оцени время.',
            en: 'Break down my task list into concrete steps and estimate time.',
        },
        decomposeCoursework: {
            ru: 'Декомпозируй мою курсовую на маленькие выполнимые задачи с оценкой времени.',
            en: 'Decompose my coursework into small actionable tasks with time estimates.',
        },
        checkLoad: {
            ru: 'Проверь мою текущую нагрузку и подскажи, что можно упростить или перенести.',
            en: 'Check my current workload and suggest what to simplify or postpone.',
        },
    },
    loading: { ru: 'Ассистент думает…', en: 'Assistant is thinking…' },
    error: {
        ru: 'Сейчас не получилось получить ответ. Попробуй ещё раз чуть позже.',
        en: 'Could not get a response right now. Please try again later.',
    },
    emptyState: {
        ru: 'Спроси про задачи, нагрузку или попроси разложить большую цель на шаги.',
        en: 'Ask about tasks, workload, or ask to break a big goal into steps.',
    },
    wellbeingTitle: { ru: 'Забота о тебе', en: 'A note for you' },
    overdueTitle: { ru: 'Возможно, зависло', en: 'Possibly stuck' },
    suggestedTitle: { ru: 'Можно добавить', en: 'Suggested tasks' },
    add: { ru: 'Добавить', en: 'Add' },
    added: { ru: 'Добавлено', en: 'Added' },
    edit: { ru: 'Изменить', en: 'Edit' },
    postpone: { ru: 'Перенести', en: 'Postpone' },
    open: { ru: 'Открыть', en: 'Open' },
    hide: { ru: 'Скрыть', en: 'Hide' },
    duplicateWarning: {
        ru: 'Похоже на уже существующую задачу',
        en: 'Looks like an existing task',
    },
    createError: {
        ru: 'Не удалось добавить задачу. Попробуй ещё раз.',
        en: 'Could not add the task. Please try again.',
    },
    minutesLabel: { ru: 'мин', en: 'min' },
    dateLabel: { ru: 'Дата', en: 'Date' },
} as const;
