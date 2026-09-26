using Etreo.Domain.Enums;

namespace Etreo.Application.DTOs;

public record TaskResponseDto(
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

public record TaskRequestDto(
    Guid UserId,
    string Title,
    string? Description,
    DateTime? Deadline,
    TimeSpan? EstimatedDuration,
    Priority? Priority,
    Guid? IconId,
    Guid? ColorId);

public record TaskRenameDto(Guid Id, string NewTitle);

public record UpdateTask(
    Guid Id,
    string Title,
    string? Description,
    DateTime? Deadline,
    TimeSpan? EstimatedDuration,
    Priority? Priority,
    Guid? IconId,
    Guid? ColorId);

public record CompletionDetails(Guid Id, TimeSpan? ActualDuration, Mood? Mood);