namespace Etreo.Application.DTOs.EventDtos;

public record EventResponseDto(
    Guid Id,
    Guid UserId,
    string Title,
    DateTime StartAt,
    DateTime? EndAt,
    TimeSpan? Duration,
    string? Location,
    string? Description,
    string? IconCode,
    string? ColorCode);