using Etreo.Application.Common.Interfaces;
using Etreo.Domain.Entities;
using Etreo.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace Etreo.Infrastructure.Persistence.Repositories;

public class RefreshTokenRepository:IRefreshTokenRepository
{
    private readonly AppDbContext _context;

    public RefreshTokenRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task AddAsync(RefreshToken refreshToken, CancellationToken cancellationToken = default)
    {
        await _context.AddAsync(refreshToken, cancellationToken);
    }

    public async Task<RefreshToken?> GetByTokenHashAsync(string tokenHash, CancellationToken cancellationToken = default)
    {
        return await _context.RefreshTokens.FirstOrDefaultAsync(token=>token.TokenHash == tokenHash, cancellationToken);
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }

    public void Delete(RefreshToken refreshToken)
    {
        _context.Remove(refreshToken);
    }
}