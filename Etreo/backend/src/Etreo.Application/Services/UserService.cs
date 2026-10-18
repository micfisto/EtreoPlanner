using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs;
using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Errors;
using Etreo.Domain.Entities;
using Etreo.Domain.Errors;

namespace Etreo.Application.Services;

public class UserService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;

    public UserService(IUserRepository userRepository, IPasswordHasher passwordHasher)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
    }

    public async Task<UserResponseDto> CreateUserAsync(CreateUserDto create,
        CancellationToken cancellationToken = default)
    {
        User? existingUser =
            await _userRepository.GetByLoginOrEmailAsync(create.Login, create.Email, cancellationToken);
        if (existingUser is not null)
        {
            if (string.Equals(create.Login, existingUser.Login, StringComparison.OrdinalIgnoreCase))
                throw new AppException(UserErrors.LoginAlreadyExists);
            if (string.Equals(create.Email, existingUser.Email, StringComparison.OrdinalIgnoreCase))
                throw new AppException(UserErrors.EmailAlreadyExists);
        }

        string passwordHash = _passwordHasher.Hash(create.Password);

        User user = new User(
            create.Login,
            create.Username,
            passwordHash,
            create.Email);

        await _userRepository.AddAsync(user, cancellationToken);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return MapToUserResponseDto(user);
    }

    public async Task<UserResponseDto> UpdateUserProfileAsync(UpdateUserProfileDto update,
        CancellationToken cancellationToken = default)
    {
        User user = await GetUserOrThrowAsync(update.Id, cancellationToken);

        if (!string.IsNullOrWhiteSpace(update.Login) || !string.IsNullOrWhiteSpace(update.Email))
        {
            User? existingUser = await _userRepository.GetByLoginOrEmailAsync(
                update.Login ?? string.Empty,
                update.Email ?? string.Empty,
                cancellationToken);

            if (existingUser is not null && existingUser.Id != update.Id)
            {
                if (!string.IsNullOrWhiteSpace(update.Login) &&
                    string.Equals(update.Login, existingUser.Login,
                        StringComparison.OrdinalIgnoreCase))
                    throw new AppException(UserErrors.LoginAlreadyExists);

                if (!string.IsNullOrWhiteSpace(update.Email) &&
                    string.Equals(update.Email, existingUser.Email,
                        StringComparison.OrdinalIgnoreCase))
                    throw new AppException(UserErrors.EmailAlreadyExists);
            }
        }

        if (!string.IsNullOrWhiteSpace(update.Login))
            user.ChangeLogin(update.Login);

        if (!string.IsNullOrWhiteSpace(update.Username))
            user.ChangeUsername(update.Username);

        if (!string.IsNullOrWhiteSpace(update.Email))
            user.ChangeEmail(update.Email);

        await _userRepository.SaveChangesAsync(cancellationToken);

        return MapToUserResponseDto(user);
    }

    public async Task<UserResponseDto> ChangePasswordAsync(ChangePasswordDto change,
        CancellationToken cancellationToken = default)
    {
        User user = await GetUserOrThrowAsync(change.Id, cancellationToken);

        if (_passwordHasher.Verify(change.OldPassword, user.PasswordHash) == false)
            throw new AppException(UserErrors.InvalidPassword);

        string newPasswordHash = _passwordHasher.Hash(change.NewPassword);
        user.ChangePassword(newPasswordHash);

        await _userRepository.SaveChangesAsync(cancellationToken);

        return MapToUserResponseDto(user);
    }

    public async Task DeactivateProfileAsync(Guid id, CancellationToken cancellationToken = default)
    {
        User user = await GetUserOrThrowAsync(id, cancellationToken);
        user.Deactivate();
        await _userRepository.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteProfileAsync(Guid id, CancellationToken cancellationToken = default)
    {
        User user = await GetUserOrThrowAsync(id, cancellationToken);
        user.Delete();
        await _userRepository.SaveChangesAsync(cancellationToken);
    }

    public async Task RecoverProfileAsync(Guid id, CancellationToken cancellationToken = default)
    {
        User user = await GetUserOrThrowAsync(id, cancellationToken);
        user.Recover();
        await _userRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task<User> GetUserOrThrowAsync(Guid id, CancellationToken cancellationToken)
    {
        User? user = await _userRepository.GetByIdAsync(id, cancellationToken);
        if (user is null)
            throw new AppException(GeneralErrors.NotFoundFor<User>());
        return user;
    }

    private static UserResponseDto MapToUserResponseDto(User user)
    {
        return new UserResponseDto(
            user.Id,
            user.Login,
            user.Username,
            user.Email
        );
    }
}