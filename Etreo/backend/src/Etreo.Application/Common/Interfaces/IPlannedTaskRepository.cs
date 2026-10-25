using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface IPlannedTaskRepository
{
    Task AddAsync(PlannedTask plannedTask, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    void Delete(PlannedTask plannedTask);
    Task<PlannedTask?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
}