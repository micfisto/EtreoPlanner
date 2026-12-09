using Etreo.Domain.Enums;

namespace Etreo.Application.DTOs.PlannedTaskDtos;

public record PlannedTaskRequestDto(
    string Title,
    string? Description,
    DateTime? Deadline,
    DateTime? StartAt,
    TimeSpan? EstimatedDuration,
    Priority? Priority,
    string? IconCode,
    string? ColorCode);