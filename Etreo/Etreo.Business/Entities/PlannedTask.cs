using Etreo.Business.Enums;

namespace Etreo.Business.Entities;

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
    
    private readonly List<PlannedTaskCompletion> _completions = new ();
    public IReadOnlyCollection<PlannedTaskCompletion> Completions => _completions;

    public PlannedTask(Guid userId, string title, string? description, DateTime? deadline, TimeSpan? estimatedDuration,
        Priority priority)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("UserId не может быть пустым");
        
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("Не указано название задачи");

        Id = Guid.NewGuid();
        UserId = userId;
        Title = title.Trim();
        Description = description?.Trim();
        Deadline = deadline;
        EstimatedDuration = estimatedDuration;
        Status = PlannedTaskStatus.Active;
        Priority = priority;
        CreatedAt = DateTime.UtcNow;
        Touch();
    }

    public void Cancel()
    {
        if (Status == PlannedTaskStatus.Completed)
            throw new InvalidOperationException("Нельзя отменить завершённую задачу");
        
        if(Status == PlannedTaskStatus.Canceled)
            throw new InvalidOperationException("Нельзя отменить повторно");
        
        Status = PlannedTaskStatus.Canceled;
        Touch();
    }

    public void Complete(DateTime completionAt, TimeSpan actualDuration, Mood? mood)
    {
        if (Status == PlannedTaskStatus.Canceled)
            throw new InvalidOperationException("Нельзя завершить отменённую задачу");

        if (Status == PlannedTaskStatus.Completed)
            throw new InvalidOperationException("Нельзя завершить повторно");
        
        Status = PlannedTaskStatus.Completed;

        _completions.Add(
            new PlannedTaskCompletion(
                Id,
                completionAt,
                actualDuration,
                mood
            ));

        Touch();
    }

    public void ChangePriority(Priority priority)
    {
        Priority = priority;
        Touch();
    }

    public void Rename(string newTitle)
    {
        
        Title = newTitle;
        Touch();
    }

    private void Touch()
    {
        UpdatedAt = DateTime.UtcNow;
    }
}