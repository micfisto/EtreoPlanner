using Etreo.Business.Enums;

namespace Etreo.Business.Entities;

public class User
{
    public Guid Id { get; private set; }
    public String Login { get; private set; }
    public String PasswordHash { get; private set; }
    public String Email { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime DeletedAt { get; private set; }
    public UserStatus Status { get; private set; }

    public User(String login, String passwordHash, String email)
    {
        if (String.IsNullOrWhiteSpace(login))
            throw new ArgumentException("Не указан логин пользователя");
        
        if (String.IsNullOrWhiteSpace(passwordHash))
            throw new ArgumentException("Не указан пароль пользователя");
        
        Id = Guid.NewGuid();
        Login = login.Trim();
        PasswordHash = passwordHash;
        Email = email.Trim();
        CreatedAt = DateTime.UtcNow;
        Status = UserStatus.Active;
    }
}