using System.Security.Cryptography;
using System.Text;
using Etreo.Application.Common.Interfaces;

namespace Etreo.Infrastructure.Authentification;

public class PasswordHasher : IPasswordHasher
{
    public string Hash(string password)
    {
        var preHashedPassword = PreHash(password);
        return BCrypt.Net.BCrypt.HashPassword(preHashedPassword);
    }

    public bool Verify(string password, string passwordHash)
    {
        var preHashedPassword = PreHash(password);
        return BCrypt.Net.BCrypt.Verify(preHashedPassword, passwordHash);
    }

    private static string PreHash(string password)
    {
        var bytes = Encoding.UTF8.GetBytes(password);
        var hashBytes = SHA256.HashData(bytes);
        return Convert.ToBase64String(hashBytes);
    }
}