using Etreo.Domain.Entities;

namespace Etreo.Application.Common.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<User> AddAsync(User user, CancellationToken cancellationToken);
    Task SaveChangesAsync(CancellationToken cancellationToken);
    Task<User?> GetByLoginOrEmailAsync(string login, string email, CancellationToken cancellationToken);
}