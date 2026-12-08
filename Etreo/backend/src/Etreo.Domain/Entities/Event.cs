using Etreo.Domain.Common;
using Etreo.Domain.Constants;
using Etreo.Domain.Errors;

namespace Etreo.Domain.Entities;

public class Event
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Title { get; private set; }
    public DateTime StartAt { get; private set; }
    public DateTime? EndAt { get; private set; }
    public TimeSpan? Duration { get; private set; }
    public string? Location { get; private set; }
    public string? Description { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    public string? IconCode { get; private set; }
    public string? ColorCode { get; private set; }

    public Event(Guid userId, string title, DateTime startAt, DateTime? endAt, string? location,
        string? description,
        string? iconCode, string? colorCode)
    {
        UserId = DomainValidators.ValidateUserId(userId);
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        Location = ValidateLocation(location);
        StartAt = DomainValidators.ValidateNotDefault(startAt);
        EndAt = ValidateEndAt(StartAt, endAt);

        Duration = CalculateDuration(StartAt, EndAt);

        Id = Guid.NewGuid();
        IconCode = DomainValidators.ValidateCode(iconCode, GeneralConstants.IconCodeRegex, GeneralConstants.MaxCodeLength, GeneralConstants.MinCodeLength);
        ColorCode = DomainValidators.ValidateCode(colorCode, GeneralConstants.HexRegex, GeneralConstants.HexCodeLength);

        Touch();
    }

    private DateTime? ValidateEndAt(DateTime startAt, DateTime? endAt)
    {
        if (endAt != null && endAt < startAt)
            throw new DomainException(EventErrors.InvalidEndingDate);
        return endAt;
    }

    private void Touch()
    {
        UpdatedAt = DateTime.UtcNow;
    }

    public void UpdateEvent(string title, DateTime startAt, DateTime? endAt, string? location, string? description,
        string? iconCode, string? colorCode)
    {
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        Location = ValidateLocation(location);
        StartAt = DomainValidators.ValidateNotDefault(startAt);
        EndAt = ValidateEndAt(StartAt, endAt);
        Duration = CalculateDuration(StartAt, EndAt);

        IconCode = DomainValidators.ValidateCode(iconCode, GeneralConstants.IconCodeRegex, GeneralConstants.MaxCodeLength, GeneralConstants.MinCodeLength);
        ColorCode = DomainValidators.ValidateCode(colorCode, GeneralConstants.HexRegex, GeneralConstants.HexCodeLength);

        Touch();
    }

    private TimeSpan? CalculateDuration(DateTime startAt, DateTime? endAt)
    {
        if (endAt == null)
            return null;

        return endAt - startAt;
    }

    private string? ValidateLocation(string? location)
    {
        if (location == null)
            return null;

        location = location.Trim();

        if (location.Length == 0)
            return null;

        if (location.Length > 254)
            throw new DomainException(EventErrors.LocationTooLong);

        return location;
    }
}