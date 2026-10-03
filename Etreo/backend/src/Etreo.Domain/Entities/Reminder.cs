using Etreo.Domain.Common;

namespace Etreo.Domain.Entities;

public class Reminder
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Title { get; private set; }
    public string? Description { get; private set; }
    public DateTime RemindAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public Reminder(Guid userId, string title, string? description, DateTime remindAt)
    {
        UserId = DomainValidators.ValidateUserId(userId);
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        RemindAt = DomainValidators.ValidateNotDefault(remindAt);

        Id = Guid.NewGuid();
        Touch();
    }

    private void Touch()
    {
        UpdatedAt = DateTime.UtcNow;
    }

    public void UpdateReminder(string title, string? description, DateTime remindAt)
    {
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        RemindAt = DomainValidators.ValidateNotDefault(remindAt);

        Touch();
    }
}