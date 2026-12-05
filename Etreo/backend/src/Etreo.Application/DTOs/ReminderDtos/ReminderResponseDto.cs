namespace Etreo.Application.DTOs.ReminderDtos;

public record ReminderResponseDto(
    Guid Id,
    Guid UserId,
    string Title,
    string? Description,
    DateTime RemindAt,
    string? IconCode,
    string? ColorCode
);