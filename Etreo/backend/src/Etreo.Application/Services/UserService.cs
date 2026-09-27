using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs;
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

    public async Task<UserResponseDto> CreateUser(CreateUserDto createUserDto,
        CancellationToken cancellationToken = default)
    {
        User? existingUser =
            await _userRepository.GetByLoginOrEmailAsync(createUserDto.Login, createUserDto.Email, cancellationToken);
        if (existingUser is not null)
        {
            if (string.Equals(createUserDto.Login, existingUser.Login, StringComparison.OrdinalIgnoreCase))
                throw new AppException(UserErrors.LoginAlreadyExists);
            if (string.Equals(createUserDto.Email, existingUser.Email, StringComparison.OrdinalIgnoreCase))
                throw new AppException(UserErrors.EmailAlreadyExists);
        }

        string passwordHash = _passwordHasher.Hash(createUserDto.Password);

        User user = new User(
            createUserDto.Login,
            createUserDto.Username,
            passwordHash,
            createUserDto.Email);

        await _userRepository.AddAsync(user, cancellationToken);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return MapToUserResponseDto(user);
    }

    public async Task<UserResponseDto> UpdateUserProfile(UpdateUserProfileDto updateDto,
        CancellationToken cancellationToken = default)
    {
        User user = await GetUserOrThrowASync(updateDto.Id, cancellationToken);

        if (!string.IsNullOrWhiteSpace(updateDto.Login) || !string.IsNullOrWhiteSpace(updateDto.Email))
        {
            User? existingUser = await _userRepository.GetByLoginOrEmailAsync(
                updateDto.Login ?? string.Empty,
                updateDto.Email ?? string.Empty,
                cancellationToken);

            if (existingUser is not null && existingUser.Id != updateDto.Id)
            {
                if (!string.IsNullOrWhiteSpace(updateDto.Login) &&
                    string.Equals(updateDto.Login, existingUser.Login,
                        StringComparison.OrdinalIgnoreCase))
                    throw new AppException(UserErrors.LoginAlreadyExists);

                if (!string.IsNullOrWhiteSpace(updateDto.Email) &&
                    string.Equals(updateDto.Email, existingUser.Email,
                        StringComparison.OrdinalIgnoreCase))
                    throw new AppException(UserErrors.EmailAlreadyExists);
            }
        }

        if (!string.IsNullOrWhiteSpace(updateDto.Login))
            user.ChangeLogin(updateDto.Login);

        if (!string.IsNullOrWhiteSpace(updateDto.Username))
            user.ChangeUsername(updateDto.Username);

        if (!string.IsNullOrWhiteSpace(updateDto.Email))
            user.ChangeEmail(updateDto.Email);

        await _userRepository.SaveChangesAsync(cancellationToken);

        return MapToUserResponseDto(user);
    }

    public async Task<UserResponseDto> ChangePassword(ChangePasswordDto changePasswordDto,
        CancellationToken cancellationToken = default)
    {
        User user = await GetUserOrThrowASync(changePasswordDto.Id, cancellationToken);

        if (_passwordHasher.Verify(changePasswordDto.OldPassword, user.PasswordHash) == false)
            throw new AppException(UserErrors.InvalidPassword);

        string newPasswordHash = _passwordHasher.Hash(changePasswordDto.NewPassword);
        user.ChangePassword(newPasswordHash);

        await _userRepository.SaveChangesAsync(cancellationToken);

        return MapToUserResponseDto(user);
    }

    public async Task DeactivateProfile(Guid id, CancellationToken cancellationToken = default)
    {
        User user = await GetUserOrThrowASync(id, cancellationToken);
        user.Deactivate();
        await _userRepository.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteProfile(Guid id, CancellationToken cancellationToken = default)
    {
        User user = await GetUserOrThrowASync(id, cancellationToken);
        user.Delete();
        await _userRepository.SaveChangesAsync(cancellationToken);
    }

    public async Task RecoverProfile(Guid id, CancellationToken cancellationToken = default)
    {
        User user = await GetUserOrThrowASync(id, cancellationToken);
        user.Recover();
        await _userRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task<User> GetUserOrThrowASync(Guid id, CancellationToken cancellationToken)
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