using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Errors;
using Etreo.Domain.Entities;
using Etreo.Domain.Errors;

namespace Etreo.Application.Services;

public class AuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IRefreshTokenGenerator _refreshTokenGenerator;
    private readonly IJwtTokenGenerator _jwtTokenGenerator;
    private readonly IPasswordHasher _passwordHasher;

    public AuthService(IUserRepository userRepository, IRefreshTokenRepository refreshTokenRepository,
        IRefreshTokenGenerator refreshTokenGenerator, IJwtTokenGenerator jwtTokenGenerator,
        IPasswordHasher passwordHasher)
    {
        _userRepository = userRepository;
        _refreshTokenRepository = refreshTokenRepository;
        _refreshTokenGenerator = refreshTokenGenerator;
        _jwtTokenGenerator = jwtTokenGenerator;
        _passwordHasher = passwordHasher;
    }

    public async Task<(string AccessToken, string RefreshToken, UserResponseDto UserDto)> LoginAsync(
        LoginRequestDto request,
        CancellationToken cancellationToken = default)
    {
        string normalizeInput = request.LoginOrEmail.Trim().ToLowerInvariant();
        User? user = await _userRepository.GetByLoginOrEmailAsync(normalizeInput, cancellationToken);
        if (user is null)
            throw new AppException(UserErrors.InvalidLoginOrEmail);

        if (_passwordHasher.Verify(request.Password, user.PasswordHash) == false)
            throw new AppException(UserErrors.InvalidPassword);

        UserResponseDto userResponse = new UserResponseDto(user.Id, user.Login, user.Username, user.Email, user.UserRole);
        return await GenerateAndSaveTokensAsync(userResponse, cancellationToken);
    }

    public async Task<(string AccessToken, string RefreshToken, UserResponseDto UserDto)> GenerateTokensForNewUserAsync(
        UserResponseDto userResponse,
        CancellationToken cancellationToken = default)
    {
        return await GenerateAndSaveTokensAsync(userResponse, cancellationToken);
    }
    
    private async Task<(string AccessToken, string RefreshToken, UserResponseDto UserDto)> GenerateAndSaveTokensAsync(
        UserResponseDto userResponse, CancellationToken cancellationToken)
    {
        string accessToken =
            _jwtTokenGenerator.GenerateAccessToken(userResponse.Id, userResponse.Email, userResponse.Username, userResponse.UserRole.ToString());
        string refreshTokenString = _refreshTokenGenerator.GenerateTokenString();
        string refreshTokenHash = _refreshTokenGenerator.HashToken(refreshTokenString);
        RefreshToken refreshToken = new RefreshToken(userResponse.Id, refreshTokenHash, DateTime.UtcNow.AddDays(30));

        await _refreshTokenRepository.AddAsync(refreshToken, cancellationToken);
        await _refreshTokenRepository.SaveChangesAsync(cancellationToken);

        return (accessToken, refreshTokenString, userResponse);
    }

    public async Task<(string AccessToken, string RefreshToken)> RefreshTokenAsync(string incomingRefreshToken,
        CancellationToken cancellationToken = default)
    {
        var incomingHash = _refreshTokenGenerator.HashToken(incomingRefreshToken);
        var storedToken = await _refreshTokenRepository.GetByTokenHashAsync(incomingHash, cancellationToken);

        if (storedToken == null || storedToken.ExpiresAt < DateTime.UtcNow || storedToken.IsRevoked)
            throw new AppException(UserErrors.InvalidRefreshToken);
        var user = await _userRepository.GetByIdAsync(storedToken.UserId, cancellationToken);
        if (user is null)
            throw new AppException(UserErrors.UserNotFound);

        storedToken.Revoke();

        string newAccessToken =
            _jwtTokenGenerator.GenerateAccessToken(user.Id, user.Email, user.Username, user.UserRole.ToString());
        string newRefreshTokenString = _refreshTokenGenerator.GenerateTokenString();
        string newRefreshTokenHash = _refreshTokenGenerator.HashToken(newRefreshTokenString);
        RefreshToken newRefreshToken = new RefreshToken(user.Id, newRefreshTokenHash, DateTime.UtcNow.AddDays(30));

        await _refreshTokenRepository.AddAsync(newRefreshToken, cancellationToken);
        await _refreshTokenRepository.SaveChangesAsync(cancellationToken);

        return (newAccessToken, newRefreshTokenString);
    }

    public async Task RevokeTokenAsync(string incomingRefreshToken, CancellationToken cancellationToken = default)
    {
        var incomingHash = _refreshTokenGenerator.HashToken(incomingRefreshToken);
        var storedToken = await _refreshTokenRepository.GetByTokenHashAsync(incomingHash, cancellationToken);
        if (storedToken is not null)
        {
            _refreshTokenRepository.Delete(storedToken);
            await _refreshTokenRepository.SaveChangesAsync(cancellationToken);
        }
    }
}