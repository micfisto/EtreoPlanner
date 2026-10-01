namespace Etreo.Application.DTOs;

public record ChangePasswordDto(
    Guid Id,
    string OldPassword,
    string NewPassword);