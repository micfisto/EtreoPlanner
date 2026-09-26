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
        UpdatedAt = DateTime.UtcNow;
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

    public void ChangePlannedDate(DateTime newPlannedDate)
    {
        RemindAt = DomainValidators.ValidateNotDefault(newPlannedDate);
        Touch();
    }
}