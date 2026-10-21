using Etreo.Domain.Enums;

namespace Etreo.Application.DTOs.UserDtos;

public record UserResponseDto(
    Guid Id,
    string Login,
    string Username,
    string Email,
    UserRole UserRole);