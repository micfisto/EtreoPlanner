export type Guid = string;
export type IsoDateString = string;
export type TimeSpanString = string;

export enum Mood {
    Angry = 'Angry',
    Stressed = 'Stressed',
    Sad = 'Sad',
    Tired = 'Tired',
    Neutral = 'Neutral',
    Calm = 'Calm',
    Happy = 'Happy',
    Satisfied = 'Satisfied',
    Proud = 'Proud',
}

export enum PlannedTaskStatus {
    Completed = 'Completed',
    Canceled = 'Canceled',
    Active = 'Active',
}

export enum TaskPriority {
    UrgentImportant = 'UrgentImportant',
    UrgentNotImportant = 'UrgentNotImportant',
    NotUrgentImportant = 'NotUrgentImportant',
    NotUrgentNotImportant = 'NotUrgentNotImportant',
}

export enum UserRole {
    User = 'User',
    Admin = 'Admin',
}

export enum UserStatus {
    Active = 'Active',
    Deactivated = 'Deactivated',
    Deleted = 'Deleted',
}

export enum EventTimeStatus {
    Past = 'Past',
    InProgress = 'InProgress',
    Upcoming = 'Upcoming',
    Later = 'Later',
}