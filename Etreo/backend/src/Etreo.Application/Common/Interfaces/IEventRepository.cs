using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface IEventRepository
{
    Task<Event> AddAsync(Event @event, CancellationToken cancellationToken);
    Task SaveChangesAsync(CancellationToken cancellationToken);
    Task DeleteAsync(Event @event, CancellationToken cancellationToken);
    Task<Event?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
}