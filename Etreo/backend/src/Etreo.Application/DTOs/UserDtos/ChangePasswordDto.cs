namespace Etreo.Application.DTOs.UserDtos;

public record ChangePasswordDto(
    Guid Id,
    string OldPassword,
    string NewPassword);