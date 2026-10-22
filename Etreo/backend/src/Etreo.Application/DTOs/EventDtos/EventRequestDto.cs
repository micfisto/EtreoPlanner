namespace Etreo.Application.DTOs.EventDtos;

public record EventRequestDto(
    string Title,
    DateTime StartAt,
    TimeSpan? Duration,
    string? Location,
    string? Description,
    Guid? IconId,
    Guid? ColorId);