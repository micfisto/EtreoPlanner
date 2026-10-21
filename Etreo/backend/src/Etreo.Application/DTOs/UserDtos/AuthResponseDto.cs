namespace Etreo.Application.DTOs.UserDtos;

public record AuthResponseDto(string Token, UserResponseDto User);