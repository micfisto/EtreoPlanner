export const authScreenI18n = {
    loginTitle: {ru: "Войти", en: "Sign In"},
    registerTitle: {ru: "Регистрация", en: "Registration"},

    loginPlaceholder: {ru: "Логин", en: "Login"},
    loginOrEmailPlaceholder: {ru: "Логин или email", en: "Login or email"},
    emailPlaceholder: {ru: "Email", en: "Email"},
    namePlaceholder: {ru: "Имя", en: "Name"},
    passwordPlaceholder: {ru: "Пароль", en: "Password"},
    confirmPasswordPlaceholder: {ru: "Повторите пароль", en: "Confirm password"},

    loginBtn: {ru: "Войти", en: "Sign In"},
    forgotPassword: {ru: "Забыли пароль?", en: "Forgot password?"},
    registerBtn: {ru: "Зарегистрироваться", en: "Register"},

    loginLink: {
        ru: "Есть аккаунт? Войти",
        en: "Already have an account? Sign in"
    },
    registerLink: {
        ru: "Нет аккаунта? Зарегистрироваться",
        en: "Don't have an account? Sign up"
    },

    serverError: {
        ru: "Не удалось выполнить запрос. Попробуйте позже.",
        en: "Request failed. Please try again later."
    },
    serverErrors: {
        'user.invalid_login_or_email': {
            ru: "Неверный логин или email",
            en: "Invalid login or email"
        },
        'user.invalid_password': {
            ru: "Неверный пароль",
            en: "Invalid password"
        },
        'user.login_exists': {
            ru: "Этот логин уже занят",
            en: "This login is already taken"
        },
        'user.email_exists': {
            ru: "Этот email уже зарегистрирован",
            en: "This email is already registered"
        },
    },
} as const;