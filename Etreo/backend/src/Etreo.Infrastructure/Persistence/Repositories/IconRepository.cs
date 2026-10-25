using Etreo.Application.Common.Interfaces;
using Etreo.Domain.Entities;
using Etreo.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace Etreo.Infrastructure.Persistence.Repositories;

public class IconRepository : IIconRepository
{
    private readonly AppDbContext _context;

    public IconRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task AddAsync(Icon icon, CancellationToken cancellationToken = default)
    {
        await _context.Icons.AddAsync(icon, cancellationToken);
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }

    public void Delete(Icon icon)
    {
        _context.Icons.Remove(icon);
    }

    public async Task<Icon?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.Icons.FirstOrDefaultAsync(icon => icon.Id == id, cancellationToken);
    }
}