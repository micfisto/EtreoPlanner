namespace Etreo.Application.DTOs.ReminderDtos;

public record ReminderRequestDto(
    Guid UserId,
    string Title,
    string? Description,
    DateTime RemindAt
);