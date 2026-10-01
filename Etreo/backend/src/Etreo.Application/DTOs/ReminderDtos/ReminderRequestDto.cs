namespace Etreo.Application.DTOs;

public record ReminderRequestDto(
    Guid UserId,
    string Title,
    string? Description,
    DateTime RemindAt
);