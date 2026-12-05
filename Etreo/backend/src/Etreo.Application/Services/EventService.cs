using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs.EventDtos;
using Etreo.Application.Errors;
using Etreo.Domain.Entities;
using Etreo.Domain.Errors;

namespace Etreo.Application.Services;

public class EventService
{
    private readonly IEventRepository _repository;

    public EventService(IEventRepository repository)
    {
        _repository = repository;
    }

    public async Task<EventResponseDto> CreateAsync(Guid userId, EventRequestDto request,
        CancellationToken cancellationToken = default)
    {
        Event @event = new Event(
            userId,
            request.Title,
            request.StartAt,
            request.EndAt,
            request.Location,
            request.Description,
            request.IconCode,
            request.ColorCode);

        await _repository.AddAsync(@event, cancellationToken);
        await _repository.SaveChangesAsync(cancellationToken);

        return MapToEventResponseDto(@event);
    }

    public async Task<EventResponseDto> UpdateAsync(Guid id, Guid userId, EventRequestDto update,
        CancellationToken cancellationToken = default)
    {
        Event @event =
            await GetForUserOrThrowAsync(id, userId, cancellationToken);

        @event.UpdateEvent(update.Title, update.StartAt, update.EndAt,
            update.Location, update.Description,
            update.IconCode, update.ColorCode);

        await _repository.SaveChangesAsync(cancellationToken);
        return MapToEventResponseDto(@event);
    }

    public async Task DeleteAsync(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        Event @event = await GetForUserOrThrowAsync(id, userId, cancellationToken);
        _repository.Delete(@event);
        await _repository.SaveChangesAsync(cancellationToken);
    }

    private async Task<Event> GetForUserOrThrowAsync(Guid id, Guid userId, CancellationToken cancellationToken)
    {
        Event? @event = await _repository.GetByIdAsync(id, cancellationToken);
        if (@event is null)
            throw new AppException(GeneralErrors.NotFoundFor<Event>());
        if (@event.UserId != userId)
            throw new AppException(GeneralErrors.AccessDeniedFor<Event>());

        return @event;
    }

    private static EventResponseDto MapToEventResponseDto(Event @event)
    {
        return new EventResponseDto(
            @event.Id,
            @event.UserId,
            @event.Title,
            @event.StartAt,
            @event.EndAt,
            @event.Duration,
            @event.Location,
            @event.Description,
            @event.IconCode,
            @event.ColorCode);
    }
}