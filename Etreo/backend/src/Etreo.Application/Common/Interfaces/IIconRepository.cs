using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface IIconRepository
{
    Task<Icon> AddAsync(Icon icon, CancellationToken cancellationToken);
    Task SaveChangesAsync(CancellationToken cancellationToken);
    Task DeleteAsync(Icon icon, CancellationToken cancellationToken);
    Task<Icon?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
}