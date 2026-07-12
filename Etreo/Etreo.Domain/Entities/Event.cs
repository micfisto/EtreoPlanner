using Etreo.Domain.Errors;

namespace Etreo.Domain.Entities;

public class Event
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Title { get; private set; }
    public DateTime StartAt { get; private set; }
    public TimeSpan? Duration { get; private set; }
    public string? Location { get; private set; }
    public string? Description { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    public Guid? IconId { get; private set; }
    public Guid? ColorId { get; private set; }

    public Event(Guid userId, string title, DateTime startAt, TimeSpan? duration, string? location, string? description,
        Guid? iconId, Guid? colorId)
    {
        UserId = DomainValidators.ValidateUserId(userId);
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        Duration = DomainValidators.ValidateDuration(duration);
        Location = ValidateLocation(location);
        StartAt = DomainValidators.ValidateNotDefault(startAt);

        Id = Guid.NewGuid();
        UpdatedAt = DateTime.UtcNow;
        IconId = iconId;
        ColorId = colorId;
    }

    private void Touch()
    {
        UpdatedAt = DateTime.UtcNow;
    }

    public void Rename(string newTitle)
    {
        Title = DomainValidators.ValidateTitle(newTitle);
        Touch();
    }

    public void ChangeDescription(string? newDescription)
    {
        Description = DomainValidators.ValidateDescription(newDescription);
        Touch();
    }

    public void ChangeStartAt(DateTime newStartAt)
    {
        StartAt = DomainValidators.ValidateNotDefault(newStartAt);
        Touch();
    }

    public void ChangeLocation(string? newLocation)
    {
        Location = ValidateLocation(newLocation);
        Touch();
    }

    public void ChangeIcon(Guid? newIconId)
    {
        IconId = newIconId;
        Touch();
    }

    public void ChangeColor(Guid? newColorId)
    {
        ColorId = newColorId;
        Touch();
    }

    public void ChangeDuration(TimeSpan? newDuration)
    {
        Duration = DomainValidators.ValidateDuration(newDuration);
        Touch();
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