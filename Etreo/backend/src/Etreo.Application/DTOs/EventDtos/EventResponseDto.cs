namespace Etreo.Application.DTOs.EventDtos;

public record EventResponseDto(
    Guid Id,
    Guid UserId,
    string Title,
    DateTime StartAt,
    TimeSpan? Duration,
    string? Location,
    string? Description,
    Guid? IconId,
    Guid? ColorId);