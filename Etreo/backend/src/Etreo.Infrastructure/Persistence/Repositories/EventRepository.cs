using Etreo.Application.Common.Interfaces;
using Etreo.Domain.Entities;
using Etreo.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace Etreo.Infrastructure.Persistence.Repositories;

public class EventRepository : IEventRepository
{
    private readonly AppDbContext _context;

    public EventRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task AddAsync(Event @event, CancellationToken cancellationToken = default)
    {
        await _context.Events.AddAsync(@event, cancellationToken);
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }

    public void Delete(Event @event)
    {
        _context.Events.Remove(@event);
    }

    public async Task<Event?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Events.FirstOrDefaultAsync(@event => @event.Id == id, cancellationToken);
    }
}