export const homeScreen = {
    yesterdayTitle: {
        ru: 'Как прошёл\nвчерашний день',
        en: 'How did\nyesterday go',
    },
    pastDayTitle: {
        ru: 'Как прошёл\nэтот день',
        en: 'How did\nthat day go',
    },
    emptyDayPlansTitle: {
        ru: 'Свободный день\n—\nредкая роскошь',
        en: 'A free day is a\n—\nrare luxury',
    },
    whatPlansTitle: {
        ru: 'Что по планам',
        en: 'What are the plans',
    },
    whatPlansDay: [
        { ru: 'на воскресенье?', en: 'for Sunday?' },
        { ru: 'на понедельник?', en: 'for Monday?' },
        { ru: 'на вторник?', en: 'for Tuesday?' },
        { ru: 'на среду?', en: 'for Wednesday?' },
        { ru: 'на четверг?', en: 'for Thursday?' },
        { ru: 'на пятницу?', en: 'for Friday?' },
        { ru: 'на субботу?', en: 'for Saturday?' },
    ],
    whatPlansToday: {
        ru: 'на сегодня?',
        en: 'for today?',
    },
    whatPlansTomorrow: {
        ru: 'на завтра?',
        en: 'for tomorrow?',
    },
    months: [
        { ru: 'Январь', en: 'January' },
        { ru: 'Февраль', en: 'February' },
        { ru: 'Март', en: 'March' },
        { ru: 'Апрель', en: 'April' },
        { ru: 'Май', en: 'May' },
        { ru: 'Июнь', en: 'June' },
        { ru: 'Июль', en: 'July' },
        { ru: 'Август', en: 'August' },
        { ru: 'Сентябрь', en: 'September' },
        { ru: 'Октябрь', en: 'October' },
        { ru: 'Ноябрь', en: 'November' },
        { ru: 'Декабрь', en: 'December' },
    ],
    monthsShort: [
        { ru: 'Янв', en: 'Jan' },
        { ru: 'Фев', en: 'Feb' },
        { ru: 'Мар', en: 'Mar' },
        { ru: 'Апр', en: 'Apr' },
        { ru: 'Май', en: 'May' },
        { ru: 'Июн', en: 'Jun' },
        { ru: 'Июл', en: 'Jul' },
        { ru: 'Авг', en: 'Aug' },
        { ru: 'Сен', en: 'Sep' },
        { ru: 'Окт', en: 'Oct' },
        { ru: 'Ноя', en: 'Nov' },
        { ru: 'Дек', en: 'Dec' },
    ],
    weekdaysFull: [
        { ru: 'Воскресенье', en: 'Sunday' },
        { ru: 'Понедельник', en: 'Monday' },
        { ru: 'Вторник', en: 'Tuesday' },
        { ru: 'Среда', en: 'Wednesday' },
        { ru: 'Четверг', en: 'Thursday' },
        { ru: 'Пятница', en: 'Friday' },
        { ru: 'Суббота', en: 'Saturday' },
    ],
    weekdaysShort: [
        { ru: 'Вс', en: 'Sun' },
        { ru: 'Пн', en: 'Mon' },
        { ru: 'Вт', en: 'Tue' },
        { ru: 'Ср', en: 'Wed' },
        { ru: 'Чт', en: 'Thu' },
        { ru: 'Пт', en: 'Fri' },
        { ru: 'Сб', en: 'Sat' },
    ],
    duration: {
        hourShort: { ru: 'ч', en: 'h' },
        minuteShort: { ru: 'мин', en: 'min' },
    },
    weekLabel: {
        ru: 'Неделя',
        en: 'Week',
    },
    emptyDayPrimaryButton: {
        ru: "Знаю, что добавить",
        en: "I know what to add"
    },
    emptyDayOrText: {
        ru: "или",
        en: "or"
    },
    emptyDayAssistantButton: {
        ru: "Помощь ассистента",
        en: "Assistant help"
    },
    timeLabel:{
        ru: "Время",
        en: "Time"
    },
    placeLabel:{
        ru: "Место",
        en: "Place"
    },
    addItem:{
        ru: "+ Добавить элемент",
        en: "+ Add item"
    },
    syncStatus: {
        synchronized: {ru: 'Синхронизировано', en: 'Synced'},
        synchronizing: {ru: 'Синхронизация…', en: 'Syncing…'},
        pending: {ru: 'Есть несохранённые изменения', en: 'Unsynced changes'},
        failed: {ru: 'Ошибка синхронизации', en: 'Sync failed'},
    },
} as const;