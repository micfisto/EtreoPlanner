export const validationErrors = {
    login: {
        required: {
            ru: "Введите логин",
            en: "Enter your login"
        },
        minLength: {
            ru: "Логин слишком короткий",
            en: "Login is too short"
        },
        maxLength: {
            ru: "Логин не должен превышать 32 символа",
            en: "Login must not exceed 32 characters"
        },
        invalid: {
            ru: "Некорректный формат логина",
            en: "Invalid login format"
        }
    },
    email: {
        required: {
            ru: "Введите адрес электронной почты",
            en: "Enter your email address"
        },
        invalid: {
            ru: "Некорректный формат email",
            en: "Invalid email format"
        }
    },
    password: {
        required: {
            ru: "Введите пароль",
            en: "Enter password"
        },
        minLength: {
            ru: "Пароль должен быть не менее 8 символов",
            en: "Password must be at least 8 characters"
        },
        maxLength: {
            ru: "Пароль не должен превышать 255 символов",
            en: "Password must not exceed 255 characters"
        },
        mismatch: {
            ru: "Пароли не совпадают",
            en: "Passwords do not match"
        }
    },
    name: {
        required: {
            ru: "Введите имя",
            en: "Enter your name"
        },
        minLength: {
            ru: "Имя слишком короткое",
            en: "Name is too short"
        },
        maxLength: {
            ru: "Имя не должно превышать 50 символов",
            en: "Name must not exceed 50 characters"
        },
        invalid: {
            ru: "Некорректный формат имени",
            en: "Invalid name format"
        }
    },
    loginOrEmail: {
        required: {
            ru: "Введите логин или email",
            en: "Enter your login or email"
        }
    }
};