using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface IReminderRepository
{
    Task<Reminder> AddAsync(Reminder reminder, CancellationToken cancellationToken);
    Task SaveChangesAsync(CancellationToken cancellationToken);
    Task DeleteAsync(Reminder reminder, CancellationToken cancellationToken);
    Task<Reminder?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
}