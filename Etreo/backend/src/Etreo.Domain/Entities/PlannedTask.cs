using Etreo.Domain.Common;
using Etreo.Domain.Constants;
using Etreo.Domain.Enums;

namespace Etreo.Domain.Entities;

public class PlannedTask
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Title { get; private set; }
    public string? Description { get; private set; }
    public DateTime? Deadline { get; private set; }
    public DateTime? StartAt { get; private set; }
    public TimeSpan? EstimatedDuration { get; private set; }
    public PlannedTaskStatus Status { get; private set; }
    public Priority Priority { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    public DateTime? CompletedAt { get; private set; }
    public TimeSpan? ActualDuration { get; private set; }
    public Mood? Mood { get; private set; }
    public string? IconCode { get; private set; }
    public string? ColorCode { get; private set; }

    public PlannedTask(Guid userId, string title, string? description, DateTime? deadline, DateTime? startAt, TimeSpan? estimatedDuration,
        Priority? priority, string? iconCode, string? colorCode)
    {
        UserId = DomainValidators.ValidateUserId(userId);
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        EstimatedDuration = DomainValidators.ValidateDuration(estimatedDuration);

        Id = Guid.NewGuid();
        Status = PlannedTaskStatus.Active;
        Deadline = deadline;
        StartAt = startAt;
        Priority = priority ?? Priority.NotUrgentImportant;
        CreatedAt = DateTime.UtcNow;
        IconCode = DomainValidators.ValidateCode(iconCode, GeneralConstants.IconCodeRegex, GeneralConstants.MaxCodeLength, GeneralConstants.MinCodeLength);
        ColorCode = DomainValidators.ValidateCode(colorCode, GeneralConstants.HexRegex, GeneralConstants.HexCodeLength);

        Touch();
    }

    private void Touch()
    {
        UpdatedAt = DateTime.UtcNow;
    }

    public void Complete(TimeSpan? actualDuration, Mood? mood)
    {
        if (Status == PlannedTaskStatus.Completed)
            return;
        Status = PlannedTaskStatus.Completed;
        ActualDuration = DomainValidators.ValidateDuration(actualDuration);
        Mood = mood;
        CompletedAt = DateTime.UtcNow;
        Touch();
    }

    public void Cancel()
    {
        if (Status == PlannedTaskStatus.Canceled)
            return;
        Status = PlannedTaskStatus.Canceled;
        Touch();
    }

    public void Reopen()
    {
        if (Status == PlannedTaskStatus.Active)
            return;
        Status = PlannedTaskStatus.Active;
        ActualDuration = null;
        Mood = null;
        CompletedAt = null;
        Touch();
    }

    public void UpdateCompletionDetails(TimeSpan? actualDuration, Mood? mood)
    {
        if (Status != PlannedTaskStatus.Completed)
            return;

        ActualDuration = DomainValidators.ValidateDuration(actualDuration);
        Mood = mood;

        Touch();
    }

    public void UpdateTask(string title, string? description, DateTime? deadline, DateTime? startAt,
        TimeSpan? estimatedDuration,
        Priority? priority, string? iconCode, string? colorCode)
    {
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        EstimatedDuration = DomainValidators.ValidateDuration(estimatedDuration);

        Deadline = deadline;
        StartAt = startAt;
        Priority = priority ?? Priority.NotUrgentImportant;
        IconCode = DomainValidators.ValidateCode(iconCode, GeneralConstants.IconCodeRegex, GeneralConstants.MaxCodeLength, GeneralConstants.MinCodeLength);
        ColorCode = DomainValidators.ValidateCode(colorCode, GeneralConstants.HexRegex, GeneralConstants.HexCodeLength);

        Touch();
    }
}