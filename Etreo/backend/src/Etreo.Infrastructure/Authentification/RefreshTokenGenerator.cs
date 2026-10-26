using System.Security.Cryptography;
using System.Text;
using Etreo.Application.Common.Interfaces;

namespace Etreo.Infrastructure.Authentification;

public class RefreshTokenGenerator : IRefreshTokenGenerator
{
    public string GenerateTokenString()
    {
        var randomNumber = new byte[64];
        using var random = RandomNumberGenerator.Create();
        random.GetBytes(randomNumber);
        return Convert.ToBase64String(randomNumber);
    }

    public string HashToken(string token)
    {
        var bytes = Encoding.UTF8.GetBytes(token);
        var hashBytes = SHA256.HashData(bytes);
        return Convert.ToBase64String(hashBytes);
    }
}