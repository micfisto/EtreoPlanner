using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface IReminderRepository
{
    Task AddAsync(Reminder reminder, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    void Delete(Reminder reminder);
    Task<Reminder?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
}