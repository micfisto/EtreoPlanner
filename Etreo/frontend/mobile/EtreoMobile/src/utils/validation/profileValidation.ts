import { Lang } from '../../i18n/i18n';
import { validationErrors } from '../../i18n/ValidateErrors.i18n';
import {
    validateEmailValue,
    validateLoginValue,
    validatePasswordValue,
    validateUsernameValue,
} from './authValidation';

export interface ProfileFormValues {
    username: string;
    login: string;
    email: string;
}

export type ProfileFormErrors = Partial<Record<keyof ProfileFormValues, string>>;

export function validateProfileForm(
    values: ProfileFormValues,
    lang: Lang = 'ru'
): ProfileFormErrors {
    const errors: ProfileFormErrors = {};

    const usernameErr = validateUsernameValue(values.username, lang);
    if (usernameErr) errors.username = usernameErr;

    const loginErr = validateLoginValue(values.login, lang);
    if (loginErr) errors.login = loginErr;

    const emailErr = validateEmailValue(values.email, lang);
    if (emailErr) errors.email = emailErr;

    return errors;
}

export interface PasswordChangeValues {
    oldPassword: string;
    newPassword: string;
    confirmNewPassword: string;
}

export type PasswordChangeErrors = Partial<Record<keyof PasswordChangeValues, string>>;

export function validatePasswordChange(
    values: PasswordChangeValues,
    lang: Lang = 'ru'
): PasswordChangeErrors {
    const errors: PasswordChangeErrors = {};

    if (!values.oldPassword) {
        errors.oldPassword = validationErrors.password.required[lang];
    }

    const newPasswordErr = validatePasswordValue(values.newPassword, lang);
    if (newPasswordErr) errors.newPassword = newPasswordErr;

    if (!values.confirmNewPassword) {
        errors.confirmNewPassword = validationErrors.password.required[lang];
    } else if (values.newPassword !== values.confirmNewPassword) {
        errors.confirmNewPassword = validationErrors.password.mismatch[lang];
    }

    return errors;
}
