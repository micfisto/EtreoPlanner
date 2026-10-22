namespace Etreo.Domain.Errors;

public static class GeneralErrors
{
    public static readonly Error UserIdEmpty = new ("general.user_id_empty");
    public static readonly Error TitleEmpty = new("general.title_empty");
    public static readonly Error MaxLengthExceeded = new("general.max_length_exceeded");
    public static readonly Error NegativeDuration = new ("general.duration_negative");
    public static readonly Error DateEmpty = new("general.date_empty");
    
    public static readonly Error CodeEmpty = new("general.code_empty");
    public static readonly Error CodeTooShort = new("general.code_too_short");
    public static readonly Error CodeTooLong = new("general.code_too_long");
    public static readonly Error CodeInvalid = new("general.code_invalid");

    public static readonly Error Forbidden = new("general.forbidden");
    public static readonly Error Unauthorized = new("general.unauthorized");
    
    public static Error NotFoundFor<T>() => new ($"{typeof(T).Name.ToLower()}.not_found");
    public static Error AccessDeniedFor<T>() => new ($"{typeof(T).Name.ToLower()}.access_denied");
}