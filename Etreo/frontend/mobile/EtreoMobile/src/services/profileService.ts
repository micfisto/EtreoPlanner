import { apiRequest } from '../api/client';
import {
    clearAuthTokens,
    getRefreshToken,
    getStoredUserId,
} from '../storage/authStorage';
import {
    localChangePassword,
    localDeactivateAccount,
    localDeleteAccount,
    localUpdateProfile,
} from './localAuth';
import {
    ChangePasswordDto,
    UpdateUserProfileDto,
    UserResponseDto,
} from '../dto/User.dto';

const AUTH_PATH = '/api/Auth';

async function requireUserId(): Promise<string> {
    const userId = await getStoredUserId();
    if (!userId) {
        throw new Error('No authenticated user');
    }
    return userId;
}

export async function updateProfile(
    dto: UpdateUserProfileDto
): Promise<UserResponseDto> {
    return localUpdateProfile(await requireUserId(), dto);
}

export async function changePassword(
    dto: ChangePasswordDto
): Promise<UserResponseDto> {
    return localChangePassword(await requireUserId(), dto);
}

export async function deactivateAccount(): Promise<void> {
    await localDeactivateAccount(await requireUserId());
}

export async function deleteAccount(): Promise<void> {
    await localDeleteAccount(await requireUserId());
}

export async function logout(): Promise<void> {
    try {
        const refreshToken = await getRefreshToken();
        if (refreshToken) {
            await apiRequest<void>('POST', `${AUTH_PATH}/logout`, {
                refreshToken,
            });
        }
    } finally {
        await clearAuthTokens();
    }
}
