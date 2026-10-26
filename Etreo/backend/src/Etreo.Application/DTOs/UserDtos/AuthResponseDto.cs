namespace Etreo.Application.DTOs.UserDtos;

public record AuthResponseDto(string AccessToken, string RefreshToken, UserResponseDto User);