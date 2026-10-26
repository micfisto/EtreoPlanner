namespace Etreo.Domain.Errors;

public static class UserErrors
{
    public static readonly Error LoginEmpty = new("user.login_empty");
    public static readonly Error LoginTooShort = new("user.login_too_short");
    public static readonly Error LoginTooLong = new("user.login_too_long");
    public static readonly Error InvalidLogin = new("user.invalid_login");

    public static readonly Error PasswordEmpty = new("user.password_empty");

    public static readonly Error EmailEmpty = new("user.email_empty");
    public static readonly Error EmailTooLong = new("user.email_long");
    public static readonly Error InvalidEmail = new("user.invalid_email");

    public static readonly Error UsernameEmpty = new("user.username_empty");
    public static readonly Error UsernameTooShort = new("user.username_too_short");
    public static readonly Error UsernameTooLong = new("user.username_too_long");
    public static readonly Error InvalidUsername = new("user.invalid_username");

    public static readonly Error CannotDeactivated = new("user.cannot_be_deactivated");
    public static readonly Error NotRecoverable = new("user.not_recoverable");
    public static readonly Error AlreadyDeleted = new("user.already_deleted");

    public static readonly Error LoginAlreadyExists = new("user.login_exists");
    public static readonly Error EmailAlreadyExists = new("user.email_exists");
    public static readonly Error InvalidPassword = new("user.invalid_password");

    public static readonly Error InvalidLoginOrEmail = new("user.invalid_login_or_email");
    public static readonly Error InvalidRefreshToken = new("user.invalid_refresh_token");
    public static readonly Error UserNotFound = new("user.not_found");

    public static readonly Error InvalidRole = new("user.invalid_role");
    public static readonly Error CannotChangeOwnRole = new("user.cannot_change_own_role");

    public static readonly Error NotActive = new("user.not_active");
}