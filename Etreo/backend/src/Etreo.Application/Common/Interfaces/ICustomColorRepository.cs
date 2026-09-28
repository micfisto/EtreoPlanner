using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface ICustomColorRepository
{
    Task<CustomColor> AddAsync(CustomColor customColor, CancellationToken cancellationToken);
    Task SaveChangesAsync(CancellationToken cancellationToken);
    Task DeleteAsync(CustomColor customColor, CancellationToken cancellationToken);
    Task<CustomColor?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
}