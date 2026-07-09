using Etreo.Domain.Errors;

namespace Etreo.Domain.Entities;

public class Event
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Title { get; private set; }
    public DateTime StartAt { get; private set; }
    public TimeSpan Duration { get; private set; }
    public string? Location { get; private set; }
    public string? Description { get; private set; }

    public Event(Guid userId, String title, DateTime startAt, TimeSpan duration, String location, String description)
    {
        userId = ValidateUserId(userId);

        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Не указано название события");

        if (duration < TimeSpan.Zero)
            throw new ArgumentException("Значение продолжительности не может быть отрицательным");

        Id = Guid.NewGuid();
        UserId = userId;
        Title = title.Trim();
        StartAt = startAt;
        Duration = duration;
        Location = location.Trim();
        Description = description.Trim();
    }

    private static Guid ValidateUserId(Guid userId)
    {
        if (userId == Guid.Empty)
            throw new DomainException(GeneralErrors.UserIdEmpty);

        return userId;
    }
}