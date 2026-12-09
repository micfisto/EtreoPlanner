export type Guid = string;
export type IsoDateString = string;
export type TimeSpanString = string;

export enum Mood {
    Bad = 'Bad',
    NotBad = 'NotBad',
    Good = 'Good',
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