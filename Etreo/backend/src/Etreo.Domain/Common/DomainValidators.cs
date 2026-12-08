using System.Text.RegularExpressions;
using Etreo.Domain.Constants;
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

        if (title.Length > GeneralConstants.MaxTitleLength)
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

        if (description.Length > GeneralConstants.MaxDescriptionLength)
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
    
    public static string? ValidateCode(string? code, Regex regex, int maxLength, int? minLength = null)
    {
        code = code?.Trim().ToLowerInvariant();

        if (!string.IsNullOrWhiteSpace(code))
        {
            if (minLength!= null && code.Length < minLength)
                throw new DomainException(GeneralErrors.CodeTooShort);

            if (code.Length > maxLength)
                throw new DomainException(GeneralErrors.CodeTooLong);

            if (!regex.IsMatch(code))
                throw new DomainException(GeneralErrors.CodeInvalid);
        }
        return code;
    }
}