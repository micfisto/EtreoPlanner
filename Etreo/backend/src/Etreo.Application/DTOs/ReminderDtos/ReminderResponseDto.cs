namespace Etreo.Application.DTOs;

public record ReminderResponseDto(
    Guid Id,
    Guid UserId,
    string Title,
    string? Description,
    DateTime RemindAt
);