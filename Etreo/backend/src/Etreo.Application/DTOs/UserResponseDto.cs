namespace Etreo.Application.DTOs;

public record UserResponseDto(
    Guid Is,
    string Login,
    string Username,
    string Email);