namespace Etreo.Application.DTOs;

public record CreateUserDto(
    string Login,
    string Username,
    string Password,
    string Email);

public record UpdateUserProfileDto(Guid Id, string? Login, string? Username, String? Email);

public record ChangePasswordDto(
    Guid Id,
    string OldPassword,
    string NewPassword);


public record UserResponseDto(
    Guid Is,
    string Login,
    string Username,
    string Email);