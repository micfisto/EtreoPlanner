using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface ITaskRepository
{
    Task<PlannedTask> AddAsync(PlannedTask plannedTask, CancellationToken cancellationToken);
    Task SaveChangesAsync(CancellationToken cancellationToken);
    Task DeleteAsync(PlannedTask plannedTask, CancellationToken cancellationToken);
    Task<PlannedTask?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
}