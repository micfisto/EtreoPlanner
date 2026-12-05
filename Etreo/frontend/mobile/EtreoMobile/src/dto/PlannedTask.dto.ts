import {
    Guid,
    IsoDateString,
    Mood,
    PlannedTaskStatus,
    Priority,
    TimeSpanString,
} from './Enums';

export interface PlannedTaskRequestDto {
    title: string;
    description: string | null;
    deadline: IsoDateString | null;
    estimatedDuration: TimeSpanString | null;
    priority: Priority | null;
    iconCode: string | null;
    colorCode: string | null;
}

export interface UpdatePlannedTaskDto {
    title: string;
    description: string | null;
    deadline: IsoDateString | null;
    estimatedDuration: TimeSpanString | null;
    priority: Priority | null;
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
    estimatedDuration: TimeSpanString | null;
    status: PlannedTaskStatus;
    priority: Priority;
    actualDuration: TimeSpanString | null;
    mood: Mood | null;
    iconCode: string | null;
    colorCode: string | null;
}