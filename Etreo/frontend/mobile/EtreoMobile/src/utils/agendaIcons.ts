import React from "react";
import { SvgProps } from "react-native-svg";
import EventIconDefault from "../../assets/icons/event-default.svg";
import TaskIconDefault from "../../assets/icons/task-default.svg";
import ReminderIconDefault from "../../assets/icons/reminder-default.svg";
// Импортируй сюда остальные SVG-иконки по мере добавления:
// import WorkIcon from "../../assets/icons/work.svg";
// import SportIcon from "../../assets/icons/sport.svg";
// import StudyIcon from "../../assets/icons/study.svg";

export type AgendaIconComponent = React.FC<SvgProps>;

export const AGENDA_ICON_MAP: Record<string, AgendaIconComponent> = {
    "task-default": TaskIconDefault,
    "event-default": EventIconDefault,
    "reminder-default": ReminderIconDefault,
    // work: WorkIcon,
    // sport: SportIcon,
    // study: StudyIcon,
};

export const AGENDA_ICON_KEYS: string[] = Object.keys(AGENDA_ICON_MAP);

export type AgendaIconKind = "Event" | "Task" | "Reminder";

export function resolveAgendaIcon(
    iconCode: string | null | undefined,
    fallbackKind: AgendaIconKind
): AgendaIconComponent {
    if (iconCode && AGENDA_ICON_MAP[iconCode]) {
        return AGENDA_ICON_MAP[iconCode];
    }
    if (fallbackKind === "Event") return EventIconDefault;
    if (fallbackKind === "Reminder") return ReminderIconDefault;
    return TaskIconDefault;
}
