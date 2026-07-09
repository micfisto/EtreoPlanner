using System.Data;
using Etreo.Domain.Enums;
using Etreo.Domain.Errors;

namespace Etreo.Domain.Entities;

public class PlannedTask
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Title { get; private set; }
    public string? Description { get; private set; }
    public DateTime? Deadline { get; private set; }
    public TimeSpan? EstimatedDuration { get; private set; }
    public PlannedTaskStatus Status { get; private set; }
    public Priority Priority { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    public DateTime? CompletedAt { get; private set; }
    public TimeSpan? ActualDuration { get; private set; }
    public Mood? Mood { get; private set; }

    public PlannedTask(Guid userId, string title, string? description, DateTime? deadline, TimeSpan? estimatedDuration,
        Priority priority)
    {
        userId = ValidateUserId(userId);
        title = ValidateTitle(title);
        description = ValidateDescription(description);
        estimatedDuration = ValidateEstimateDuration(estimatedDuration);

        Id = Guid.NewGuid();
        UserId = userId;
        Title = title;
        Description = description;
        Deadline = deadline;
        EstimatedDuration = estimatedDuration;
        Status = PlannedTaskStatus.Active;
        Priority = priority;
        CreatedAt = DateTime.UtcNow;

        Touch();
    }

    private void Touch()
    {
        UpdatedAt = DateTime.UtcNow;
    }


    public void ChangeStatus(PlannedTaskStatus newStatus, TimeSpan? actualDuration, Mood? mood)
    {
        Status = newStatus;
        
        if (Status == PlannedTaskStatus.Completed)
        {
            CompletedAt = DateTime.UtcNow;
            ActualDuration = actualDuration;
            Mood = mood;
        }

        CompletedAt = null;
        ActualDuration = null;
        Mood = null;
        
        Touch();
    }

    public void Rename(string newTitle)
    {
        newTitle = ValidateTitle(newTitle);
        Title = newTitle;
        Touch();
    }

    public void ChangeDescription(string? newDescription)
    {
        newDescription = ValidateDescription(newDescription);
        Description = newDescription;
        Touch();
    }

    public void ChangeDeadline(DateTime? newDeadline)
    {
        Deadline = newDeadline;
        Touch();
    }

    public void ChangePriority(Priority priority)
    {
        Priority = priority;
        Touch();
    }

    public void ChangeEstimatedDuration(TimeSpan? newEstimatedDuration)
    {
        newEstimatedDuration = ValidateEstimateDuration(newEstimatedDuration);
        EstimatedDuration = newEstimatedDuration;
        Touch();
    }

    private static string ValidateTitle(string title)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new DomainException(GeneralErrors.TitleEmpty);

        title = title.Trim();

        if (title.Length > 200)
            throw new DomainException(GeneralErrors.MaxLengthExceeded);

        return title;
    }

    private static string? ValidateDescription(string? description)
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

    private static TimeSpan? ValidateEstimateDuration(TimeSpan? duration)
    {
        if (duration is null)
            return null;

        if (duration < TimeSpan.Zero)
            throw new DomainException(GeneralErrors.NegativeDuration);

        return duration;
    }

    private static Guid ValidateUserId(Guid userId)
    {
        if (userId == Guid.Empty)
            throw new DomainException(GeneralErrors.UserIdEmpty);

        return userId;
    }
}