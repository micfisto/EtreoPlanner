namespace Etreo.Domain.Errors;

public class CustomColorErrors
{
    public static readonly Error ValueEmpty = new("custom_color.value_empty");
    public static readonly Error ValueTooShort = new("custom_color.value_too_short");
    public static readonly Error ValueTooLong = new("custom_color.value_too_long");
    public static readonly Error ValueInvalid = new("custom_color.value_invalid");
}