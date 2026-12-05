namespace Etreo.Domain.Errors;

public class EventErrors
{
    public static readonly Error LocationTooLong = new("event.location_too_long");
    public  static readonly Error InvalidEndingDate = new("event.invalid_ending_date");
}