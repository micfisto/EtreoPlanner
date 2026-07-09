using Etreo.Domain.Enums;

namespace Etreo.Domain.Entities;

public class User
{
    public Guid Id { get; private set; }
    public String Username { get; private set; }
    public String PasswordHash { get; private set; }
    public String Email { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime DeletedAt { get; private set; }
    public UserStatus Status { get; private set; }

    public User(String login, String passwordHash, String email)
    {
       
        
        if (String.IsNullOrWhiteSpace(passwordHash))
            throw new ArgumentException("Не указан пароль пользователя");
        
        Id = Guid.NewGuid();
        Username = login.Trim();
        PasswordHash = passwordHash;
        Email = email.Trim();
        CreatedAt = DateTime.UtcNow;
        Status = UserStatus.Active;
    }
    public void ChangeLogin(String newName)
    {
      
    }
    
    public void ChangePassword(String newPasswordHash){}
    
    public void ChangeEmail(String newEmail){}
    
    public void Delete(){}
    public void Deactivate(){}
    
    public void Recover(){}
    
    private void ValidateUsername(string username){}
    private void ValidatePasswordHash(string passwordHash){}
    private void ValidateEmail(string email){}
}