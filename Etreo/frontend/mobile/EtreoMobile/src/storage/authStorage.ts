import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = 'etreo-access-token';
const REFRESH_TOKEN_KEY = 'etreo-refresh-token';
const USER_ID_KEY = 'etreo-user-id';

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

export async function clearAuthTokens() {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}