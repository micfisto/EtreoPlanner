import { apiRequest } from './client';
import {
    CompletionDetailsDto,
    PlannedTaskRequestDto,
    PlannedTaskResponseDto,
    UpdatePlannedTaskDto,
} from '../dto/PlannedTask.dto';
import { EventRequestDto, EventResponseDto } from '../dto/Event.dto';
import { ReminderRequestDto, ReminderResponseDto } from '../dto/Reminder.dto';

const TASKS_PATH = '/api/PlannedTask';
const EVENTS_PATH = '/api/Event';
const REMINDERS_PATH = '/api/Reminder';

export function apiCreateTask(dto: PlannedTaskRequestDto) {
    return apiRequest<PlannedTaskResponseDto>('POST', TASKS_PATH, dto);
}

export function apiUpdateTask(id: string, dto: UpdatePlannedTaskDto) {
    return apiRequest<PlannedTaskResponseDto>('PUT', `${TASKS_PATH}/${id}`, dto);
}

export function apiDeleteTask(id: string) {
    return apiRequest<void>('DELETE', `${TASKS_PATH}/${id}`);
}

export function apiCompleteTask(id: string, dto: CompletionDetailsDto) {
    return apiRequest<PlannedTaskResponseDto>(
        'PUT',
        `${TASKS_PATH}/${id}/complete`,
        dto
    );
}

export function apiReopenTask(id: string) {
    return apiRequest<PlannedTaskResponseDto>(
        'POST',
        `${TASKS_PATH}/${id}/reopen`
    );
}

export function apiCreateEvent(dto: EventRequestDto) {
    return apiRequest<EventResponseDto>('POST', EVENTS_PATH, dto);
}

export function apiUpdateEvent(id: string, dto: EventRequestDto) {
    return apiRequest<EventResponseDto>('PUT', `${EVENTS_PATH}/${id}`, dto);
}

export function apiDeleteEvent(id: string) {
    return apiRequest<void>('DELETE', `${EVENTS_PATH}/${id}`);
}

export function apiCreateReminder(dto: ReminderRequestDto) {
    return apiRequest<ReminderResponseDto>('POST', REMINDERS_PATH, dto);
}

export function apiUpdateReminder(id: string, dto: ReminderRequestDto) {
    return apiRequest<ReminderResponseDto>('PUT', `${REMINDERS_PATH}/${id}`, dto);
}

export function apiDeleteReminder(id: string) {
    return apiRequest<void>('DELETE', `${REMINDERS_PATH}/${id}`);
}
