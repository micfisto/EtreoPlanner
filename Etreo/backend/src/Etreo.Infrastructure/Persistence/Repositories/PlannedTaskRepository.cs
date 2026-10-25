using Etreo.Application.Common.Interfaces;
using Etreo.Domain.Entities;
using Etreo.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace Etreo.Infrastructure.Persistence.Repositories;

public class PlannedTaskRepository:IPlannedTaskRepository
{
    private readonly AppDbContext _context;

    public PlannedTaskRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task AddAsync(PlannedTask plannedTask, CancellationToken cancellationToken = default)
    {
        await _context.PlannedTasks.AddAsync(plannedTask, cancellationToken);
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }

    public void Delete(PlannedTask plannedTask)
    {
        _context.PlannedTasks.Remove(plannedTask);
    }

    public async Task<PlannedTask?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.PlannedTasks.FirstOrDefaultAsync(task => task.Id == id, cancellationToken);
    }
}