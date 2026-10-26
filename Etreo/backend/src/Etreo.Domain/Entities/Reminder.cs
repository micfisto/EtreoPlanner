using Etreo.Domain.Common;

namespace Etreo.Domain.Entities;

public class Reminder
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Title { get; private set; }
    public string? Description { get; private set; }
    public DateTime RemindAt { get; private set; }
    public Guid? IconId { get; private set; }
    public Guid? ColorId { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public Reminder(Guid userId, string title, string? description, DateTime remindAt,   Guid? iconId,
        Guid? colorId)
    {
        UserId = DomainValidators.ValidateUserId(userId);
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        RemindAt = DomainValidators.ValidateNotDefault(remindAt);
        
        IconId = iconId;
        ColorId = colorId;

        Id = Guid.NewGuid();
        Touch();
    }

    private void Touch()
    {
        UpdatedAt = DateTime.UtcNow;
    }

    public void UpdateReminder(string title, string? description, DateTime remindAt,  Guid? iconId, Guid? colorId)
    {
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        RemindAt = DomainValidators.ValidateNotDefault(remindAt);

        IconId = iconId;
        ColorId = colorId;
        
        Touch();
    }
}