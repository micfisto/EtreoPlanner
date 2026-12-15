import * as SecureStore from "expo-secure-store";
import { UserResponseDto } from "../dto/User.dto";

const ACCESS_TOKEN_KEY = 'etreo-access-token';
const REFRESH_TOKEN_KEY = 'etreo-refresh-token';
const USER_ID_KEY = 'etreo-user-id';
const USER_KEY = 'etreo-user';

function isUserResponseDto(value: unknown): value is UserResponseDto {
    if (typeof value !== 'object' || value === null) return false;
    const user = value as Record<string, unknown>;
    return (
        typeof user.id === 'string' && user.id.length > 0 &&
        typeof user.login === 'string' &&
        typeof user.username === 'string' &&
        typeof user.email === 'string' &&
        typeof user.userRole === 'string'
    );
}

export async function saveAuthToken(accessToken: string, refreshToken?: string) {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
        await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    }
}

export async function getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function saveUserId(userId: string): Promise<void> {
    await SecureStore.setItemAsync(USER_ID_KEY, userId);
}

export async function getStoredUserId(): Promise<string | null> {
    return SecureStore.getItemAsync(USER_ID_KEY);
}

export async function saveUser(user: UserResponseDto): Promise<void> {
    await Promise.all([
        SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)),
        saveUserId(user.id),
    ]);
}

export async function getStoredUser(): Promise<UserResponseDto | null> {
    const raw = await SecureStore.getItemAsync(USER_KEY);
    if (!raw) return null;

    let parsed: unknown;
    try {
        parsed = JSON.parse(raw);
    } catch {
        parsed = null;
    }

    if (isUserResponseDto(parsed)) {
        return parsed;
    }

    await SecureStore.deleteItemAsync(USER_KEY);
    return null;
}

export async function clearAuthTokens() {
    await Promise.all([
        SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.deleteItemAsync(USER_ID_KEY),
        SecureStore.deleteItemAsync(USER_KEY),
    ]);
}