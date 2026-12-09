using Etreo.Domain.Enums;

namespace Etreo.Application.DTOs.PlannedTaskDtos;

public record UpdatePlannedTaskDto(
    string Title,
    string? Description,
    DateTime? Deadline,
    DateTime? StartAt,
    TimeSpan? EstimatedDuration,
    Priority? Priority,
    string? IconCode,
    string? ColorCode);