namespace Etreo.Application.DTOs;

public record CreateUserDto(
    string Login,
    string Username,
    string Password,
    string Email);