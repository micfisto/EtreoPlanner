using Etreo.Domain.Enums;

namespace Etreo.Application.DTOs;

public record CompletionDetailsDto(Guid Id, Guid UserId, TimeSpan? ActualDuration, Mood? Mood);