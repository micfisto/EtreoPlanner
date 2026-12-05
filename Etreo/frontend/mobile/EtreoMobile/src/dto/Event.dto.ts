import {
    Guid,
    IsoDateString,
    TimeSpanString,
} from './Enums';

export interface EventRequestDto {
    title: string;
    startAt: IsoDateString;
    endAt: IsoDateString | null;
    location: string | null;
    description: string | null;
    iconCode: string | null;
    colorCode: string | null;
}

export interface EventResponseDto {
    id: Guid;
    userId: Guid;
    title: string;
    startAt: IsoDateString;
    endAt: IsoDateString | null;
    duration: TimeSpanString | null;
    location: string | null;
    description: string | null;
    iconCode: string | null;
    colorCode: string | null;
}