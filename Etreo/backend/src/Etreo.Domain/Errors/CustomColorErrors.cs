namespace Etreo.Domain.Errors;

public class CustomColorErrors
{
    public static readonly Error ValueEmpty = new("color.value_empty");
    public static readonly Error ValueTooShort = new("color.value_too_short");
    public static readonly Error ValueTooLong = new("color.value_too_long");
    public static readonly Error ValueInvalid = new("color.value_invalid");
}