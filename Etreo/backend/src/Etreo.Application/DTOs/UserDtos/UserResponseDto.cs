namespace Etreo.Application.DTOs.UserDtos;

public record UserResponseDto(
    Guid Is,
    string Login,
    string Username,
    string Email);