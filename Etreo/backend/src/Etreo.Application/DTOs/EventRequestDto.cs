namespace Etreo.Application.DTOs;

public record EventRequestDto(
    Guid UserId,
    string Title,
    DateTime StartAt,
    TimeSpan? Duration,
    string? Location,
    string? Description,
    Guid? IconId,
    Guid? ColorId);