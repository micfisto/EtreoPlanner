namespace Etreo.Application.DTOs.ReminderDtos;

public record ReminderRequestDto(
    string Title,
    string? Description,
    DateTime RemindAt,
    Guid? IconId,
    Guid? ColorId
);