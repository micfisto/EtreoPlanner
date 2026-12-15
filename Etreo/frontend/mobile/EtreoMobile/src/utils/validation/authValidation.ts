import {Lang} from '../../i18n/i18n';
import {validationErrors} from '../../i18n/ValidateErrors.i18n';

export type AuthFormMode = 'login' | 'register';

export interface AuthFormValues {
    loginOrEmail: string;
    loginPassword: string;
    login: string;
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export type AuthFormErrors = Partial<Record<keyof AuthFormValues, string>>;

const AUTH_LIMITS = {
    minLoginOrUsername: 3,
    maxLogin: 32,
    maxUsername: 50,
    maxEmail: 254,
    minPassword: 8,
    maxPassword: 255,
};

const LOGIN_REGEX = /^[a-z0-9_-]+$/;
const USERNAME_REGEX = /^[a-zа-яA-ZА-ЯёЁ0-9 _-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmailValue(value: string, lang: Lang): string | undefined {
    const trimmed = value.trim().toLowerCase();

    if (!trimmed)
        return validationErrors.email.required[lang];

    if (trimmed.length > AUTH_LIMITS.maxEmail || !EMAIL_REGEX.test(trimmed))
        return validationErrors.email.invalid[lang];

    return undefined;
}

export function validatePasswordValue(value: string, lang: Lang): string | undefined {
    if (!value)
        return validationErrors.password.required[lang];

    if (value.length < AUTH_LIMITS.minPassword)
        return validationErrors.password.minLength[lang];

    if (value.length > AUTH_LIMITS.maxPassword)
        return validationErrors.password.maxLength[lang];

    return undefined;
}

export function validateLoginValue(value: string, lang: Lang): string | undefined {
    const trimmed = value.trim().toLowerCase();

    if (!trimmed)
        return validationErrors.login.required[lang];

    if (trimmed.length < AUTH_LIMITS.minLoginOrUsername)
        return validationErrors.login.minLength[lang];

    if (trimmed.length > AUTH_LIMITS.maxLogin)
        return validationErrors.login.maxLength[lang];

    if (!LOGIN_REGEX.test(trimmed))
        return validationErrors.login.invalid[lang];

    return undefined;
}

export function validateUsernameValue(value: string, lang: Lang): string | undefined {
    const normalized = value.trim().replace(/\s+/g, ' ');

    if (!normalized)
        return validationErrors.name.required[lang];

    if (normalized.length < AUTH_LIMITS.minLoginOrUsername)
        return validationErrors.name.minLength[lang];

    if (normalized.length > AUTH_LIMITS.maxUsername)
        return validationErrors.name.maxLength[lang];

    if (!USERNAME_REGEX.test(normalized))
        return validationErrors.name.invalid[lang];

    return undefined;
}

export function validateAuthForm(
    mode: AuthFormMode,
    values: AuthFormValues,
    lang: Lang = 'ru'
): AuthFormErrors {
    const errors: AuthFormErrors = {};

    if (mode === 'login') {
        const identifier = values.loginOrEmail.trim();
        if (!identifier) {
            errors.loginOrEmail = validationErrors.loginOrEmail.required[lang];
        } else if (identifier.includes('@')) {
            const emailErr = validateEmailValue(identifier, lang);
            if (emailErr) errors.loginOrEmail = emailErr;
        } else {
            const loginErr = validateLoginValue(identifier, lang);
            if (loginErr) errors.loginOrEmail = loginErr;
        }

        const passwordErr = validatePasswordValue(values.loginPassword, lang);
        if (passwordErr) errors.loginPassword = passwordErr;

        return errors;
    }

    const loginErr = validateLoginValue(values.login, lang);
    if (loginErr) errors.login = loginErr;

    const usernameErr = validateUsernameValue(values.name, lang);
    if (usernameErr) errors.name = usernameErr;

    const emailErr = validateEmailValue(values.email, lang);
    if (emailErr) errors.email = emailErr;

    const passwordErr = validatePasswordValue(values.password, lang);
    if (passwordErr) errors.password = passwordErr;

    if (!values.confirmPassword) {
        errors.confirmPassword = validationErrors.password.required[lang];
    } else if (values.password !== values.confirmPassword) {
        errors.confirmPassword = validationErrors.password.mismatch[lang];
    }

    return errors;
}