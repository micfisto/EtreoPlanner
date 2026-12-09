import {EventTimeStatus, PlannedTaskStatus, TaskPriority} from "../dto/Enums";
import {Lang} from "./i18n";

export const AgendaItemModal = {
    modes: {
        create: {ru: "Создать", en: "Create"},
        edit: {ru: "Редактировать", en: "Edit"},
    },
    kinds: {
        task: {ru: "Задача", en: "Task"},
        event: {ru: "Событие", en: "Event"},
        reminder: {ru: "Напоминание", en: "Reminder"},
    },
    taskStatus: {
        [PlannedTaskStatus.Active]: {ru: "Активна", en: "Active"},
        [PlannedTaskStatus.Completed]: {ru: "Завершена", en: "Completed"},
        [PlannedTaskStatus.Canceled]: {ru: "Отменена", en: "Canceled"},
    },
    eventStatus: {
        [EventTimeStatus.Past]: {ru: "Прошло", en: "Past"},
        [EventTimeStatus.InProgress]: {ru: "Идёт сейчас", en: "In progress"},
        [EventTimeStatus.Upcoming]: {ru: "Скоро", en: "Upcoming"},
        [EventTimeStatus.Later]: {ru: "Предстоит", en: "Upcoming later"},
    } satisfies Record<EventTimeStatus, Record<Lang, string>>,
    priorities: {
        [TaskPriority.UrgentImportant]: {ru: "срочно и важно", en: "urgent & important"},
        [TaskPriority.UrgentNotImportant]: {ru: "срочно, но не важно", en: "urgent, not important"},
        [TaskPriority.NotUrgentImportant]: {ru: "не срочно, но важно", en: "not urgent, important"},
        [TaskPriority.NotUrgentNotImportant]: {ru: "не срочно и не важно", en: "not urgent & not important"},
    } satisfies Record<TaskPriority, Record<Lang, string>>,
    fields: {
        title: {ru: "Название", en: "Title"},
        description: {ru: "Описание", en: "Description"},
        deadline: {ru: "Дедлайн", en: "Deadline"},
        startAt: {ru: "Начало", en: "Start"},
        estimatedDuration: {ru: "Займёт", en: "Takes"},
        priority: {ru: "Приоритет", en: "Priority"},
        location: {ru: "Место", en: "Location"},
        remindAt: {ru: "Напомнить", en: "Remind at"},
        allDay: {ru: "Весь день", en: "All day"},
    },
    actions: {
        cancel: {ru: "Отменить", en: "Cancel"},
        save: {ru: "Сохранить", en: "Save"},
        edit: {ru: "Редактировать", en: "Edit"},
        delete: {ru: "Удалить", en: "Delete"},
    },
    noDeadlineText: {ru: "нет", en: "none"},
    notScheduledText: {ru: "не запланировано", en: "not scheduled"},
    unknown: {ru: "неизвестно", en: "unknown"},
    hours: {ru: "ч", en: "h"},
    minutes: {ru: "мин", en: "min"},
};