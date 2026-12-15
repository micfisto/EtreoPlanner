import {
    clearAuthTokens,
    getAccessToken,
    getRefreshToken,
    saveAuthToken,
} from '../storage/authStorage';

// TODO: для реального устройства укажите LAN-IP машины с бэкендом
// (localhost на телефоне указывает на сам телефон).
export const API_BASE_URL = 'http://localhost:5118';

export class ApiError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

type SessionExpiredHandler = () => void;

let onSessionExpired: SessionExpiredHandler | null = null;

export function setOnSessionExpired(handler: SessionExpiredHandler | null): void {
    onSessionExpired = handler;
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefreshAccessToken(): Promise<boolean> {
    if (!refreshPromise) {
        refreshPromise = (async () => {
            const refreshToken = await getRefreshToken();
            if (!refreshToken) return false;

            try {
                const response = await fetch(`${API_BASE_URL}/api/Auth/refresh`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken }),
                });
                if (!response.ok) return false;

                const data = await response.json();
                if (typeof data?.accessToken !== 'string' || !data.accessToken) {
                    return false;
                }

                await saveAuthToken(
                    data.accessToken,
                    typeof data.refreshToken === 'string' ? data.refreshToken : undefined
                );
                return true;
            } catch {
                return false;
            }
        })().finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
}

async function handleUnauthorized(path: string): Promise<never> {
    const isAuthEndpoint = path.startsWith('/api/Auth');
    if (!isAuthEndpoint && (await tryRefreshAccessToken())) {
        // токен обновлён — повторный запрос выполнит вызывающий код
        throw new ApiError(401, 'token_refreshed');
    }

    await clearAuthTokens();
    onSessionExpired?.();
    throw new ApiError(401, 'unauthorized');
}

export async function apiRequest<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    body?: unknown,
    retried = false
): Promise<T> {
    const token = await getAccessToken();
    const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (response.status === 401 && !retried) {
        try {
            await handleUnauthorized(path);
        } catch (error) {
            if (error instanceof ApiError && error.message === 'token_refreshed') {
                return apiRequest<T>(method, path, body, true);
            }
            throw error;
        }
    }

    if (!response.ok) {
        let message = `HTTP ${response.status}`;
        try {
            const data = await response.json();
            if (data?.message) message = data.message;
            else if (data?.title) message = data.title;
            else if (typeof data?.error === 'string') message = data.error;
        } catch {
            // ignore non-JSON error bodies
        }
        throw new ApiError(response.status, message);
    }

    if (response.status === 204) {
        return undefined as T;
    }
    return (await response.json()) as T;
}
