export const profileScreen = {
    title: {ru: 'Профиль', en: 'Profile'},

    usernameLabel: {ru: 'Имя', en: 'Name'},
    loginLabel: {ru: 'Логин', en: 'Login'},
    emailLabel: {ru: 'Email', en: 'Email'},

    editProfile: {ru: 'Редактировать профиль', en: 'Edit profile'},
    save: {ru: 'Сохранить', en: 'Save'},
    cancel: {ru: 'Отмена', en: 'Cancel'},

    changePasswordTitle: {ru: 'Смена пароля', en: 'Change password'},
    currentPasswordPlaceholder: {ru: 'Текущий пароль', en: 'Current password'},
    newPasswordPlaceholder: {ru: 'Новый пароль', en: 'New password'},
    confirmNewPasswordPlaceholder: {ru: 'Повторите новый пароль', en: 'Confirm new password'},

    settingsTitle: {ru: 'Настройки', en: 'Settings'},
    languageLabel: {ru: 'Язык', en: 'Language'},

    logout: {ru: 'Выйти из аккаунта', en: 'Sign out'},
    logoutConfirmTitle: {ru: 'Выход из аккаунта', en: 'Sign out'},
    logoutConfirmMessage: {
        ru: 'Вы действительно хотите выйти из аккаунта?',
        en: 'Do you really want to sign out?'
    },
    logoutConfirm: {ru: 'Выйти', en: 'Sign out'},
    logoutCancel: {ru: 'Отмена', en: 'Cancel'},
    logoutError: {
        ru: 'Не удалось выйти из аккаунта. Попробуйте позже.',
        en: 'Failed to sign out. Please try again later.'
    },

    deactivateAccount: {ru: 'Деактивировать', en: 'Deactivate'},
    deleteAccount: {ru: 'Удалить аккаунт', en: 'Delete account'},
    deletePermanently: {ru: 'Удалить', en: 'Delete'},
    deleteAccountConfirmTitle: {ru: 'Удаление аккаунта', en: 'Delete account'},
    deleteAccountConfirmMessage: {
        ru: 'Вы можете деактивировать аккаунт: он будет восстановим в течение 30 дней, после чего восстановление станет невозможным. При безвозвратном удалении ваши данные будут анонимизированы, и доступ к ним будет утрачен.',
        en: 'You can deactivate your account: it will be recoverable for 30 days, after which recovery becomes impossible. Permanent deletion anonymizes your data and access to it will be lost.'
    },
    deleteAccountError: {
        ru: 'Не удалось удалить аккаунт. Попробуйте позже.',
        en: 'Failed to delete account. Please try again later.'
    },
    deactivateAccountError: {
        ru: 'Не удалось деактивировать аккаунт. Попробуйте позже.',
        en: 'Failed to deactivate account. Please try again later.'
    },

    profileUpdated: {ru: 'Профиль обновлён', en: 'Profile updated'},
    passwordChanged: {ru: 'Пароль изменён', en: 'Password changed'},

    serverError: {
        ru: 'Не удалось выполнить запрос. Попробуйте позже.',
        en: 'Request failed. Please try again later.'
    },
    serverErrors: {
        'user.invalid_login_or_email': {
            ru: 'Неверный логин или email',
            en: 'Invalid login or email'
        },
        'user.invalid_password': {
            ru: 'Неверный пароль',
            en: 'Invalid password'
        },
        'user.login_exists': {
            ru: 'Этот логин уже занят',
            en: 'This login is already taken'
        },
        'user.email_exists': {
            ru: 'Этот email уже зарегистрирован',
            en: 'This email is already registered'
        },
        'user.not_found': {
            ru: 'Пользователь не найден',
            en: 'User not found'
        },
    },
} as const;
