import {
    Guid,
    IsoDateString,
    Mood,
    PlannedTaskStatus,
    TaskPriority,
    TimeSpanString,
} from './Enums';

export interface PlannedTaskRequestDto {
    title: string;
    description: string | null;
    deadline: IsoDateString | null;
    startAt: IsoDateString | null;
    estimatedDuration: TimeSpanString | null;
    priority: TaskPriority | null;
    iconCode: string | null;
    colorCode: string | null;
}

export interface UpdatePlannedTaskDto {
    title: string;
    description: string | null;
    deadline: IsoDateString | null;
    startAt: IsoDateString | null;
    estimatedDuration: TimeSpanString | null;
    priority: TaskPriority | null;
    iconCode: string | null;
    colorCode: string | null;
}

export interface CompletionDetailsDto {
    actualDuration: TimeSpanString | null;
    mood: Mood | null;
}

export interface PlannedTaskResponseDto {
    id: Guid;
    userId: Guid;
    title: string;
    description: string | null;
    deadline: IsoDateString | null;
    startAt: IsoDateString | null;
    estimatedDuration: TimeSpanString | null;
    status: PlannedTaskStatus;
    priority: TaskPriority;
    actualDuration: TimeSpanString | null;
    mood: Mood | null;
    iconCode: string | null;
    colorCode: string | null;
}