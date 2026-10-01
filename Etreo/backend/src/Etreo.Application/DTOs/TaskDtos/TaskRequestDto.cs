using Etreo.Domain.Enums;

namespace Etreo.Application.DTOs;

public record TaskRequestDto(
    Guid UserId,
    string Title,
    string? Description,
    DateTime? Deadline,
    TimeSpan? EstimatedDuration,
    Priority? Priority,
    Guid? IconId,
    Guid? ColorId);