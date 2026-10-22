using Etreo.Domain.Enums;

namespace Etreo.Application.DTOs.PlannedTaskDtos;

public record PlannedTaskResponseDto(
    Guid Id,
    Guid UserId,
    string Title,
    string? Description,
    DateTime? Deadline,
    TimeSpan? EstimatedDuration,
    PlannedTaskStatus Status,
    Priority Priority,
    TimeSpan? ActualDuration,
    Mood? Mood,
    Guid? IconId,
    Guid? ColorId
);