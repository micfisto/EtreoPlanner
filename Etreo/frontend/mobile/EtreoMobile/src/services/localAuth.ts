import * as Crypto from 'expo-crypto';
import { scrypt } from 'scrypt-js';
import { getDatabase } from '../db/database';
import { ApiError } from '../api/client';
import {
    AuthResponseDto,
    ChangePasswordDto,
    CreateUserDto,
    LoginRequestDto,
    UpdateUserProfileDto,
    UserResponseDto,
} from '../dto/User.dto';
import { UserRole } from '../dto/Enums';

const LOCAL_ACCESS_TOKEN = 'local-session';

interface UserRow {
    id: string;
    login: string;
    username: string;
    email: string;
    passwordHash: string;
    userRole: string;
    status: string;
    deactivatedAt: string | null;
}

const USER_STATUS = {
    Active: 'Active',
    Deactivated: 'Deactivated',
    Deleted: 'Deleted',
} as const;

const RECOVERY_PERIOD_DAYS = 30;

function rowToUser(row: UserRow): UserResponseDto {
    return {
        id: row.id,
        login: row.login,
        username: row.username,
        email: row.email,
        userRole: row.userRole as UserRole,
    };
}

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEY_LEN = 64;
const SCRYPT_PREFIX = 'scrypt$';

function utf8Bytes(value: string): Uint8Array {
    const bytes: number[] = [];
    for (let i = 0; i < value.length; i++) {
        let code = value.charCodeAt(i);
        if (code < 0x80) {
            bytes.push(code);
        } else if (code < 0x800) {
            bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
        } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < value.length) {
            const next = value.charCodeAt(++i);
            code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
            bytes.push(
                0xf0 | (code >> 18),
                0x80 | ((code >> 12) & 0x3f),
                0x80 | ((code >> 6) & 0x3f),
                0x80 | (code & 0x3f)
            );
        } else {
            bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
        }
    }
    return new Uint8Array(bytes);
}

function toHex(bytes: Uint8Array): string {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i++) {
        bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return bytes;
}

async function scryptHash(password: string, salt: Uint8Array): Promise<string> {
    const derived = await scrypt(
        utf8Bytes(password),
        salt,
        SCRYPT_N,
        SCRYPT_R,
        SCRYPT_P,
        SCRYPT_KEY_LEN
    );
    return toHex(derived);
}

async function createPasswordHash(password: string): Promise<string> {
    const saltBytes = await Crypto.getRandomBytesAsync(16);
    const saltHex = toHex(saltBytes);
    const hash = await scryptHash(password, saltBytes);
    return `${SCRYPT_PREFIX}${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${saltHex}$${hash}`;
}

async function verifyScrypt(password: string, stored: string): Promise<boolean> {
    const parts = stored.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
    const saltHex = parts[4];
    const expected = parts[5];
    const actual = await scryptHash(password, fromHex(saltHex));
    return actual === expected;
}

// Legacy-хеши ранних версий: `<uuid-salt>:<sha256-hex>`
async function verifyLegacy(password: string, stored: string): Promise<boolean> {
    const separator = stored.indexOf(':');
    if (separator <= 0) return false;
    const salt = stored.slice(0, separator);
    const expected = stored.slice(separator + 1);
    const actual = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        `${salt}:${password}`
    );
    return actual === expected;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
    if (stored.startsWith(SCRYPT_PREFIX)) {
        return verifyScrypt(password, stored);
    }
    return verifyLegacy(password, stored);
}

async function findByLoginOrEmail(normalized: string): Promise<UserRow | null> {
    const db = await getDatabase();
    return db.getFirstAsync<UserRow>(
        `SELECT * FROM users WHERE login = ? OR email = ?`,
        [normalized, normalized]
    );
}

async function findById(id: string): Promise<UserRow | null> {
    const db = await getDatabase();
    return db.getFirstAsync<UserRow>(`SELECT * FROM users WHERE id = ?`, [id]);
}

function toAuthResponse(user: UserResponseDto): AuthResponseDto {
    return {
        accessToken: LOCAL_ACCESS_TOKEN,
        refreshToken: '',
        user,
    };
}

export async function localRegister(dto: CreateUserDto): Promise<AuthResponseDto> {
    const normalizedLogin = dto.login.trim().toLowerCase();
    const normalizedEmail = dto.email.trim().toLowerCase();
    const db = await getDatabase();

    const existingLogin = await db.getFirstAsync<UserRow>(
        `SELECT id FROM users WHERE login = ?`,
        [normalizedLogin]
    );
    if (existingLogin) {
        throw new ApiError(409, 'user.login_exists');
    }

    const existingEmail = await db.getFirstAsync<UserRow>(
        `SELECT id FROM users WHERE email = ?`,
        [normalizedEmail]
    );
    if (existingEmail) {
        throw new ApiError(409, 'user.email_exists');
    }

    const id = Crypto.randomUUID();
    const passwordHash = await createPasswordHash(dto.password);
    await db.runAsync(
        `INSERT INTO users (id, login, username, email, passwordHash, userRole, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            id,
            normalizedLogin,
            dto.username.trim().replace(/\s+/g, ' '),
            normalizedEmail,
            passwordHash,
            UserRole.User,
            new Date().toISOString(),
        ]
    );

    return toAuthResponse({
        id,
        login: normalizedLogin,
        username: dto.username.trim().replace(/\s+/g, ' '),
        email: normalizedEmail,
        userRole: UserRole.User,
    });
}

export async function localLogin(dto: LoginRequestDto): Promise<AuthResponseDto> {
    const normalized = dto.loginOrEmail.trim().toLowerCase();
    const user = await findByLoginOrEmail(normalized);
    if (!user) {
        throw new ApiError(400, 'user.invalid_login_or_email');
    }
    const valid = await verifyPassword(dto.password, user.passwordHash);
    if (!valid) {
        throw new ApiError(400, 'user.invalid_password');
    }
    if (user.status === USER_STATUS.Deactivated) {
        throw new ApiError(403, 'user.deactivated');
    }
    if (user.status === USER_STATUS.Deleted) {
        throw new ApiError(400, 'user.invalid_login_or_email');
    }

    return toAuthResponse(rowToUser(user));
}

export async function localUpdateProfile(
    userId: string,
    dto: UpdateUserProfileDto
): Promise<UserResponseDto> {
    const db = await getDatabase();
    const current = await findById(userId);
    if (!current) {
        throw new ApiError(404, 'user.not_found');
    }

    const newLogin = dto.login?.trim().toLowerCase() || current.login;
    const newEmail = dto.email?.trim().toLowerCase() || current.email;
    const newUsername = dto.username?.trim().replace(/\s+/g, ' ') || current.username;

    if (newLogin !== current.login) {
        const conflict = await db.getFirstAsync<UserRow>(
            `SELECT id FROM users WHERE login = ? AND id != ?`,
            [newLogin, userId]
        );
        if (conflict) throw new ApiError(409, 'user.login_exists');
    }
    if (newEmail !== current.email) {
        const conflict = await db.getFirstAsync<UserRow>(
            `SELECT id FROM users WHERE email = ? AND id != ?`,
            [newEmail, userId]
        );
        if (conflict) throw new ApiError(409, 'user.email_exists');
    }

    await db.runAsync(
        `UPDATE users SET login = ?, username = ?, email = ? WHERE id = ?`,
        [newLogin, newUsername, newEmail, userId]
    );

    return {
        id: current.id,
        login: newLogin,
        username: newUsername,
        email: newEmail,
        userRole: current.userRole as UserRole,
    };
}

export async function localUserExists(userId: string): Promise<boolean> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ id: string }>(
        `SELECT id FROM users WHERE id = ?`,
        [userId]
    );
    return row !== null;
}

export async function localDeactivateAccount(userId: string): Promise<void> {
    const db = await getDatabase();
    const current = await findById(userId);
    if (!current) {
        throw new ApiError(404, 'user.not_found');
    }
    if (current.status !== USER_STATUS.Active) {
        throw new ApiError(400, 'user.cannot_be_deactivated');
    }
    await db.runAsync(
        `UPDATE users SET status = ?, deactivatedAt = ? WHERE id = ?`,
        [USER_STATUS.Deactivated, new Date().toISOString(), userId]
    );
}

export async function localRecoverAccount(userId: string): Promise<void> {
    const db = await getDatabase();
    const current = await findById(userId);
    if (!current) {
        throw new ApiError(404, 'user.not_found');
    }
    if (current.status !== USER_STATUS.Deactivated || !current.deactivatedAt) {
        throw new ApiError(400, 'user.not_recoverable');
    }
    const deadline = new Date(current.deactivatedAt).getTime() + RECOVERY_PERIOD_DAYS * 86_400_000;
    if (Date.now() > deadline) {
        throw new ApiError(400, 'user.not_recoverable');
    }
    await db.runAsync(
        `UPDATE users SET status = ?, deactivatedAt = NULL WHERE id = ?`,
        [USER_STATUS.Active, userId]
    );
}

export async function localDeleteAccount(userId: string): Promise<void> {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
        const current = await findById(userId);
        if (!current) {
            throw new ApiError(404, 'user.not_found');
        }
        if (current.status === USER_STATUS.Deleted) {
            throw new ApiError(400, 'user.already_deleted');
        }

        const shortId = userId.replace(/-/g, '').slice(0, 8);
        const anonymizedPasswordHash = Crypto.randomUUID().replace(/-/g, '');

        await db.runAsync(
            `UPDATE users SET login = ?, username = ?, email = ?, passwordHash = ?, status = ?, deactivatedAt = NULL WHERE id = ?`,
            [
                `delete_user_${shortId}`,
                `delete_user_${shortId}`,
                `${shortId}@example.deleted`,
                anonymizedPasswordHash,
                USER_STATUS.Deleted,
                userId,
            ]
        );
    });
}

async function findDeactivatedByCredentials(
    loginOrEmail: string,
    password: string
): Promise<UserRow> {
    const normalized = loginOrEmail.trim().toLowerCase();
    const user = await findByLoginOrEmail(normalized);
    if (!user || user.status === USER_STATUS.Deleted) {
        throw new ApiError(400, 'user.invalid_login_or_email');
    }
    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
        throw new ApiError(400, 'user.invalid_password');
    }
    if (user.status !== USER_STATUS.Deactivated) {
        throw new ApiError(400, 'user.not_recoverable');
    }
    return user;
}

export async function localRecoverByCredentials(
    loginOrEmail: string,
    password: string
): Promise<AuthResponseDto> {
    const user = await findDeactivatedByCredentials(loginOrEmail, password);
    if (!user.deactivatedAt) {
        throw new ApiError(400, 'user.not_recoverable');
    }
    const deadline = new Date(user.deactivatedAt).getTime() + RECOVERY_PERIOD_DAYS * 86_400_000;
    if (Date.now() > deadline) {
        throw new ApiError(400, 'user.not_recoverable');
    }

    const db = await getDatabase();
    await db.runAsync(
        `UPDATE users SET status = ?, deactivatedAt = NULL WHERE id = ?`,
        [USER_STATUS.Active, user.id]
    );

    return toAuthResponse(rowToUser({ ...user, status: USER_STATUS.Active, deactivatedAt: null }));
}

export async function localDeleteByCredentials(
    loginOrEmail: string,
    password: string
): Promise<void> {
    const user = await findDeactivatedByCredentials(loginOrEmail, password);
    await localDeleteAccount(user.id);
}

export async function localChangePassword(
    userId: string,
    dto: ChangePasswordDto
): Promise<UserResponseDto> {
    const db = await getDatabase();
    const current = await findById(userId);
    if (!current) {
        throw new ApiError(404, 'user.not_found');
    }

    const valid = await verifyPassword(dto.oldPassword, current.passwordHash);
    if (!valid) {
        throw new ApiError(400, 'user.invalid_password');
    }

    const passwordHash = await createPasswordHash(dto.newPassword);
    await db.runAsync(`UPDATE users SET passwordHash = ? WHERE id = ?`, [
        passwordHash,
        userId,
    ]);

    return rowToUser(current);
}
