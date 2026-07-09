namespace Etreo.Domain.Errors;

public static class GeneralErrors
{
    public static readonly Error UserIdEmpty = new ("general.user_id_empty");
    public static readonly Error TitleEmpty = new("general.title_empty");
    public static readonly Error MaxLengthExceeded = new("general.maz_length_exceeded");
    public static readonly Error NegativeDuration = new ("task.duration_negative");
}