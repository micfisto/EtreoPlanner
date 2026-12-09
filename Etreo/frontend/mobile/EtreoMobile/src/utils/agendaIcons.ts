import React from "react";
import { SvgProps } from "react-native-svg";
import EventIconDefault from "../../assets/icons/event-default.svg";
import TaskIconDefault from "../../assets/icons/task-default.svg";
import ReminderIconDefault from "../../assets/icons/reminder-default.svg";
import BoltIcon from "../../assets/icons/bolt.svg";
import CalendarIcon from "../../assets/icons/calendar.svg";
import HourglassIcon from "../../assets/icons/hourglass.svg";
import HoursIcon from "../../assets/icons/hours.svg";
import ScheduleIcon from "../../assets/icons/schedule.svg";

export type AgendaIconComponent = React.FC<SvgProps>;

export const AGENDA_ICON_MAP: Record<string, AgendaIconComponent> = {
    "task-default": TaskIconDefault,
    "event-default": EventIconDefault,
    "reminder-default": ReminderIconDefault,
    bolt: BoltIcon,
    calendar: CalendarIcon,
    hourglass: HourglassIcon,
    hours: HoursIcon,
    schedule: ScheduleIcon,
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
