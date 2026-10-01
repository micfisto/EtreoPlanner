namespace Etreo.Application.DTOs;

public record UpdateUserProfileDto(Guid Id, string? Login, string? Username, String? Email);