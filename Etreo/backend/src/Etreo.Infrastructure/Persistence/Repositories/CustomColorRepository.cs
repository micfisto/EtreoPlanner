using Etreo.Application.Common.Interfaces;
using Etreo.Domain.Entities;
using Etreo.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace Etreo.Infrastructure.Persistence.Repositories;

public class CustomColorRepository : ICustomColorRepository
{
    private readonly AppDbContext _context;

    public CustomColorRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task AddAsync(CustomColor customColor, CancellationToken cancellationToken = default)
    {
        await _context.CustomColors.AddAsync(customColor, cancellationToken);
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }

    public void Delete(CustomColor customColor)
    {
        _context.CustomColors.Remove(customColor);
    }

    public async Task<CustomColor?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.CustomColors.FirstOrDefaultAsync(color => color.Id == id, cancellationToken);
    }
}