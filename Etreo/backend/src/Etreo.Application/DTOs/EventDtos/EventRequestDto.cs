namespace Etreo.Application.DTOs.EventDtos;

public record EventRequestDto(
    string Title,
    DateTime StartAt,
    DateTime? EndAt,
    string? Location,
    string? Description,
    string? IconCode,
    string? ColorCode);