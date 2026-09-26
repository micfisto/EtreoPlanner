using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface ITaskRepository
{
    Task<PlannedTask> AddAsync(PlannedTask plannedTask);
    Task SaveChangesAsync();
    Task DeleteAsync(PlannedTask plannedTask);
    Task <PlannedTask> GetByIdAsync(Guid id);
}