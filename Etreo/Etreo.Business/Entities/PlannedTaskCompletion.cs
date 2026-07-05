using Etreo.Business.Enums;

namespace Etreo.Business.Entities;

public class PlannedTaskCompletion
{
    public Guid Id { get; private set; }
    public Guid TaskId { get; private set; }
    public DateTime CompletedAt { get; private set; }
    public TimeSpan? ActualDuration { get; private set; }
    public Mood? Mood { get; private set; }

    public PlannedTaskCompletion(Guid taskId, DateTime completedAt, TimeSpan? actualDuration, Mood? mood)
    {
        if (taskId == Guid.Empty)
            throw new ArgumentException("TaskId не может быть пустым");

        if (completedAt > DateTime.UtcNow)
            throw new ArgumentException("Дата не может быть выставлена в будущем");
        
        if (actualDuration < TimeSpan.Zero)
            throw new ArgumentException("Продолжительность не может быть отрицательной");
        
        Id = Guid.NewGuid();
        TaskId = taskId;
        CompletedAt = completedAt;
        ActualDuration = actualDuration;
        Mood = mood;
    }
}