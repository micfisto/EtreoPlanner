namespace Etreo.Application.Common.Interfaces;

public interface IRefreshTokenGenerator
{
    string GenerateTokenString();
    string HashToken(string token);
}