using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface IIconRepository
{
    Task AddAsync(Icon icon, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    void Delete(Icon icon);
    Task<Icon?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
}