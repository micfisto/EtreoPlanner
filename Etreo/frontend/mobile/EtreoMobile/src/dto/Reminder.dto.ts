import {
    Guid,
    IsoDateString,
} from './Enums';

export interface ReminderRequestDto {
    title: string;
    description: string | null;
    remindAt: IsoDateString;
    iconCode: string | null;
    colorCode: string | null;
}

export interface ReminderResponseDto {
    id: Guid;
    userId: Guid;
    title: string;
    description: string | null;
    remindAt: IsoDateString;
    iconCode: string | null;
    colorCode: string | null;
}