namespace Etreo.Application.DTOs.UserDtos;

public record CreateUserDto(
    string Login,
    string Username,
    string Password,
    string Email);