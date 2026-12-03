export type Lang = 'ru' | 'en';

export const authContent = {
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

}

export const translations = {
    ru: {
        auth: {
            loginTitle: 'Войти',
            registerTitle: 'Регистрация',
            loginOrEmailPlaceholder: 'Логин или email',
            usernamePlaceholder: 'Логин',
            emailPlaceholder: 'Email',
            namePlaceholder: 'Имя',
            passwordPlaceholder: 'Пароль',
            confirmPasswordPlaceholder: 'Повторите пароль',
            loginButton: 'Войти',
            registerButton: 'Зарегистрироваться',
            requiredField: 'Обязательно для заполнения',
            passwordMismatch: 'Пароли не совпадают',
            noAccountPrompt: 'Нет аккаунта?',
            goToRegister: 'Зарегистрироваться',
            hasAccountPrompt: 'Есть аккаунт?',
            goToLogin: 'Войти',
        },
        home: {
            monthYearSample: 'Декабрь, 2026',
            weekdaysShort: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
            emptyTitleLine1: 'Свободный день',
            emptyTitleLine2: 'редкая роскошь',
            addKnownAction: 'Знаю, что добавить',
            orSeparator: 'или',
            assistantAction: 'Помощь ассистента',
            calendarModalTitle: 'Выбор даты',
            closeModal: 'Закрыть',
            contentModalTitle: 'План на выбранный день',
            tabProfile: 'Профиль',
            tabSchedule: 'Расписание',
            tabAssistant: 'Ассистент',
        },
    },
    en: {
        auth: {
            loginTitle: 'Sign In',
            registerTitle: 'Sign Up',
            loginOrEmailPlaceholder: 'Username or email',
            usernamePlaceholder: 'Username',
            emailPlaceholder: 'Email',
            namePlaceholder: 'Name',
            passwordPlaceholder: 'Password',
            confirmPasswordPlaceholder: 'Confirm password',
            loginButton: 'Sign In',
            registerButton: 'Create Account',
            requiredField: 'Required field',
            passwordMismatch: 'Passwords do not match',
            noAccountPrompt: "Don't have an account?",
            goToRegister: 'Sign Up',
            hasAccountPrompt: 'Already have an account?',
            goToLogin: 'Sign In',
        },
        home: {
            monthYearSample: 'December, 2026',
            weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            emptyTitleLine1: 'A free day is a',
            emptyTitleLine2: 'rare luxury',
            addKnownAction: 'I know what to add',
            orSeparator: 'or',
            assistantAction: 'Ask assistant',
            calendarModalTitle: 'Pick a date',
            closeModal: 'Close',
            contentModalTitle: 'Plan for selected day',
            tabProfile: 'Profile',
            tabSchedule: 'Schedule',
            tabAssistant: 'Assistant',
        },
    },
} as const;

export const mockWeekDays = [
    {id: '2026-11-30', dayNumber: '31', weekIndex: 0},
    {id: '2026-12-01', dayNumber: '01', weekIndex: 1},
    {id: '2026-12-02', dayNumber: '02', weekIndex: 2},
    {id: '2026-12-03', dayNumber: '03', weekIndex: 3},
    {id: '2026-12-04', dayNumber: '04', weekIndex: 4},
    {id: '2026-12-05', dayNumber: '05', weekIndex: 5},
    {id: '2026-12-06', dayNumber: '06', weekIndex: 6},
];