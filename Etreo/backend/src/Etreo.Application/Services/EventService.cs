using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs;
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

    public async Task<EventResponseDto> CreateEvent(EventRequestDto request,
        CancellationToken cancellationToken = default)
    {
        Event @event = new Event(
            request.UserId,
            request.Title,
            request.StartAt,
            request.Duration,
            request.Location,
            request.Description,
            request.IconId,
            request.ColorId);

        await _repository.AddAsync(@event, cancellationToken);
        await _repository.SaveChangesAsync(cancellationToken);

        return MapToEventResponseDto(@event);
    }

    public async Task<EventResponseDto> UpdateEvent(EventResponseDto update,
        CancellationToken cancellationToken = default)
    {
        Event @event =
            await GetEventForUserOrThrowAsync(update.Id, update.UserId, cancellationToken);
       
        @event.UpdateEvent(update.Title, update.StartAt, update.Duration,
            update.Location, update.Description,
            update.IconId, update.ColorId);
        
        await _repository.SaveChangesAsync(cancellationToken);
        return MapToEventResponseDto(@event);
    }

    public async Task DeleteEvent(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        Event @event = await GetEventForUserOrThrowAsync(id, userId, cancellationToken);
        await _repository.DeleteAsync(@event, cancellationToken);
        await _repository.SaveChangesAsync(cancellationToken);
    }

    private async Task<Event> GetEventForUserOrThrowAsync(Guid id, Guid userId, CancellationToken cancellationToken)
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
            @event.Duration,
            @event.Location,
            @event.Description,
            @event.IconId,
            @event.ColorId);
    }
}