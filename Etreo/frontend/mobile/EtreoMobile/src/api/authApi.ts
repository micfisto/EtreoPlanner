import { apiRequest } from './client';
import {
    AuthResponseDto,
    CreateUserDto,
    LoginRequestDto,
} from '../dto/User.dto';

const AUTH_PATH = '/api/Auth';

export function apiLogin(dto: LoginRequestDto) {
    return apiRequest<AuthResponseDto>('POST', `${AUTH_PATH}/auth`, dto);
}

export function apiRegister(dto: CreateUserDto) {
    return apiRequest<AuthResponseDto>('POST', `${AUTH_PATH}/register`, dto);
}
