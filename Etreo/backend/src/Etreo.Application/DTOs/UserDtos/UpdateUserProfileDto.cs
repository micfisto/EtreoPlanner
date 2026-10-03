namespace Etreo.Application.DTOs.UserDtos;

public record UpdateUserProfileDto(Guid Id, string? Login, string? Username, String? Email);