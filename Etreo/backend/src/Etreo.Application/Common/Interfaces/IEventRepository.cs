using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface IEventRepository
{
    Task AddAsync(Event @event, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    void Delete(Event @event);
    Task<Event?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
}