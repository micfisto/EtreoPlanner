using Etreo.Domain.Enums;

namespace Etreo.Application.DTOs.TaskDtos;

public record UpdateTaskDto(
    Guid Id,
    Guid UserId,
    string Title,
    string? Description,
    DateTime? Deadline,
    TimeSpan? EstimatedDuration,
    Priority? Priority,
    Guid? IconId,
    Guid? ColorId);