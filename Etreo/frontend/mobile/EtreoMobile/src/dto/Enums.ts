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

export enum Priority {
    VeryHigh = 'VeryHigh',
    High = 'High',
    Medium = 'Medium',
    Low = 'Low',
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