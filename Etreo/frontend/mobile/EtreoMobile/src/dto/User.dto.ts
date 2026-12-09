import { Guid, UserRole } from './Enums';

export interface UserResponseDto {
    id: Guid;
    login: string;
    username: string;
    email: string;
    userRole: UserRole;
}

export interface AuthResponseDto {
    accessToken: string;
    refreshToken: string;
    user: UserResponseDto;
}

export interface LoginRequestDto {
    loginOrEmail: string;
    password: string;
}

export interface RefreshTokenRequestDto {
    refreshToken: string;
}

export interface CreateUserDto {
    login: string;
    username: string;
    password: string;
    email: string;
}

export interface UpdateUserProfileDto {
    login: string | null;
    username: string | null;
    email: string | null;
}

export interface ChangePasswordDto {
    oldPassword: string;
    newPassword: string;
}

export interface ChangeUserRoleDto {
    newRole: UserRole;
}
