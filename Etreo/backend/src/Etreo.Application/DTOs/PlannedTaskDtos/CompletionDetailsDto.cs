using Etreo.Domain.Enums;

namespace Etreo.Application.DTOs.PlannedTaskDtos;

public record CompletionDetailsDto(TimeSpan? ActualDuration, Mood? Mood);