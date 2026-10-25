using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface ICustomColorRepository
{
    Task AddAsync(CustomColor customColor, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    void Delete(CustomColor customColor);
    Task<CustomColor?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
}