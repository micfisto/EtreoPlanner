using System.Net.Mail;
using System.Text.RegularExpressions;
using Etreo.Domain.Constants;
using Etreo.Domain.Enums;
using Etreo.Domain.Errors;

namespace Etreo.Domain.Entities;

public class User
{
    public Guid Id { get; private set; }
    public string Username { get; private set; }
    public string Login { get; private set; }
    public string PasswordHash { get; private set; }
    public string Email { get; private set; }
    public UserRole UserRole { get; private set; }
    public DateTime CreatedAt { get; private set; }
    private DateTime? DeactivatedAt { get; set; }
    private UserStatus Status { get; set; }
    public DateTime UpdatedAt { get; private set; }

    public ICollection<PlannedTask> PlannedTasks { get; set; } = new List<PlannedTask>();
    public ICollection<Event> Events { get; set; } = new List<Event>();
    public ICollection<Reminder> Reminders { get; set; } = new List<Reminder>();
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();

    private const int RecoveryPeriodDays = 30;

    private static readonly Regex LoginRegex = new(@"^[a-z0-9_-]+$", RegexOptions.Compiled);
    private static readonly Regex UsernameRegex = new(@"^[a-zа-яA-ZА-ЯёЁ0-9 _-]+$", RegexOptions.Compiled);

    public User(string login, string username, string passwordHash, string email)
    {
        Login = ValidateLogin(login);
        PasswordHash = ValidateHashedPassword(passwordHash);
        Username = ValidateUsername(username);
        Email = ValidateEmail(email);
        UserRole = UserRole.User;

        Id = Guid.NewGuid();
        CreatedAt = DateTime.UtcNow;
        Status = UserStatus.Active;
        
        Touch();
    }

    private void Touch()
    {
        UpdatedAt = DateTime.UtcNow;
    }

    public User(string login, string username, string passwordHash, string email, UserRole userRole) : this(login,
        username,
        passwordHash, email)
    {
        UserRole = ValidateRole(userRole);
        Touch();
    }


    private UserRole ValidateRole(UserRole userRole)
    {
        if (!Enum.IsDefined(typeof(UserRole), userRole))
            throw new DomainException(UserErrors.InvalidRole);
        return userRole;
    }

    public void ChangeLogin(string newLogin)
    {
        EnsureIsActive();
        Login = ValidateLogin(newLogin);
        Touch();
    }

    public void ChangePassword(string newPasswordHash)
    {
        EnsureIsActive();
        PasswordHash = ValidateHashedPassword(newPasswordHash);
        Touch();
    }

    public void ChangeEmail(string newEmail)
    {
        EnsureIsActive();
        Email = ValidateEmail(newEmail);
        Touch();
    }

    public void ChangeUsername(string newUsername)
    {
        EnsureIsActive();
        Username = ValidateUsername(newUsername);
        Touch();
    }

    public void ChangeRole(UserRole userRole)
    {
        EnsureIsActive();
        UserRole = ValidateRole(userRole);
        Touch();
    }

    private void Anonymize()
    {
        var shortId = Id.ToString("N")[..8];
        Login = $"delete_user_{shortId}";
        PasswordHash = Guid.NewGuid().ToString("N");
        Email = $"{shortId}@example.deleted";
        Username = $"delete_user_{shortId}";
    }

    private void EnsureIsActive()
    {
        if (Status != UserStatus.Active)
            throw new DomainException(UserErrors.NotActive);
    }

    public void Deactivate()
    {
        if (Status != UserStatus.Active)
            throw new DomainException(UserErrors.CannotDeactivated);

        DeactivatedAt = DateTime.UtcNow;
        Status = UserStatus.Deactivated;
        Touch();
    }

    public void Recover()
    {
        if (Status != UserStatus.Deactivated)
            throw new DomainException(UserErrors.NotRecoverable);

        if (DeactivatedAt is null)
            throw new DomainException(UserErrors.NotRecoverable);

        if (DateTime.UtcNow > DeactivatedAt.Value.AddDays(RecoveryPeriodDays))
            throw new DomainException(UserErrors.NotRecoverable);

        DeactivatedAt = null;
        Status = UserStatus.Active;
        Touch();
    }

    public void Delete()
    {
        if (Status == UserStatus.Deleted)
            throw new DomainException(UserErrors.AlreadyDeleted);

        Anonymize();

        Status = UserStatus.Deleted;
        DeactivatedAt = null;
        Touch();
    }

    private static string ValidateLogin(string login)
    {
        if (string.IsNullOrWhiteSpace(login))
            throw new DomainException(UserErrors.LoginEmpty);

        login = login.Trim().ToLowerInvariant();

        if (login.Length < UserConstants.MinLoginOrUsernameLength)
            throw new DomainException(UserErrors.LoginTooShort);

        if (login.Length > UserConstants.MaxLoginLength)
            throw new DomainException(UserErrors.LoginTooLong);

        if (!LoginRegex.IsMatch(login))
            throw new DomainException(UserErrors.InvalidLogin);

        return login;
    }

    private static string ValidateHashedPassword(string passwordHash)
    {
        if (string.IsNullOrWhiteSpace(passwordHash))
            throw new DomainException(UserErrors.PasswordEmpty);

        return passwordHash;
    }

    private static string ValidateEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            throw new DomainException(UserErrors.EmailEmpty);

        email = email.Trim().ToLowerInvariant();

        if (email.Length > UserConstants.MaxEmailLength)
            throw new DomainException(UserErrors.EmailTooLong);

        try
        {
            _ = new MailAddress(email);
        }
        catch
        {
            throw new DomainException(UserErrors.InvalidEmail);
        }

        return email;
    }

    private static string ValidateUsername(string username)
    {
        if (string.IsNullOrWhiteSpace(username))
            throw new DomainException(UserErrors.UsernameEmpty);

        username = Regex.Replace(username.Trim(), @"\s+", " ");

        if (username.Length < UserConstants.MinLoginOrUsernameLength)
            throw new DomainException(UserErrors.UsernameTooShort);

        if (username.Length > UserConstants.MaxUsernameLength)
            throw new DomainException(UserErrors.UsernameTooLong);

        if (!UsernameRegex.IsMatch(username))
            throw new DomainException(UserErrors.InvalidUsername);

        return username;
    }
}