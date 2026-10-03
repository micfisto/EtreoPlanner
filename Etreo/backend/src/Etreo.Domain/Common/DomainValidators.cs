using Etreo.Domain.Errors;

namespace Etreo.Domain.Common;

internal static class DomainValidators
{
    public static Guid ValidateUserId(Guid userId)
    {
        if (userId == Guid.Empty)
            throw new DomainException(GeneralErrors.UserIdEmpty);

        return userId;
    }

    public static string ValidateTitle(string title)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new DomainException(GeneralErrors.TitleEmpty);

        title = title.Trim();

        if (title.Length > 200)
            throw new DomainException(GeneralErrors.MaxLengthExceeded);

        return title;
    }

    public static string? ValidateDescription(string? description)
    {
        if (description is null)
            return null;

        description = description.Trim();

        if (description.Length == 0)
            return null;

        if (description.Length > 800)
            throw new DomainException(GeneralErrors.MaxLengthExceeded);

        return description;
    }
    
    public static TimeSpan? ValidateDuration(TimeSpan? duration)
    {
        if (duration is null)
            return null;

        if (duration < TimeSpan.Zero)
            throw new DomainException(GeneralErrors.NegativeDuration);

        return duration;
    }
    
    public static DateTime ValidateNotDefault(DateTime startAt)
    {
        if (startAt == default)
            throw new DomainException(GeneralErrors.DateEmpty);

        return startAt;
    }
}