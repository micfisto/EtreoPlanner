import { apiRequest } from '../api/client';
import {
    clearAuthTokens,
    getRefreshToken,
} from '../storage/authStorage';
import {
    ChangePasswordDto,
    UpdateUserProfileDto,
    UserResponseDto,
} from '../dto/User.dto';

const USER_PATH = '/api/User';
const AUTH_PATH = '/api/Auth';

export async function updateProfile(
    dto: UpdateUserProfileDto
): Promise<UserResponseDto> {
    return apiRequest<UserResponseDto>('PUT', USER_PATH, dto);
}

export async function changePassword(
    dto: ChangePasswordDto
): Promise<UserResponseDto> {
    return apiRequest<UserResponseDto>(
        'POST',
        `${USER_PATH}/change-password`,
        dto
    );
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
