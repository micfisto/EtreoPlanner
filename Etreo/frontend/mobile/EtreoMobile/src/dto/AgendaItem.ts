import {PlannedTaskResponseDto} from "./PlannedTask.dto";
import {EventResponseDto} from "./Event.dto";
import {ReminderResponseDto} from "./Reminder.dto";

export type AgendaItem =
    | {
    kind: 'Task';
    data: PlannedTaskResponseDto;
}
    | {
    kind: 'Event';
    data: EventResponseDto;
}
    | {
    kind: 'Reminder';
    data: ReminderResponseDto;
};