using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs;
using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Errors;
using Etreo.Domain.Entities;
using Etreo.Domain.Enums;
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
        string normalizedLogin = create.Login.Trim().ToLowerInvariant();
        string normalizedEmail = create.Email.Trim().ToLowerInvariant();

        if (await _userRepository.GetByLoginAsync(normalizedLogin, cancellationToken) is not null)
            throw new AppException(UserErrors.LoginAlreadyExists);

        if (await _userRepository.GetByEmailAsync(normalizedEmail, cancellationToken) is not null)
            throw new AppException(UserErrors.EmailAlreadyExists);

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
        User currentUser = await GetUserOrThrowAsync(update.Id, cancellationToken);

        if (!string.IsNullOrWhiteSpace(update.Username))
            currentUser.ChangeUsername(update.Username);

        if (!string.IsNullOrWhiteSpace(update.Login))
        {
            string normalizedLogin = update.Login.Trim().ToLowerInvariant();

            if (!string.Equals(normalizedLogin, currentUser.Login, StringComparison.OrdinalIgnoreCase))
            {
                User? existingUserByLogin = await _userRepository.GetByLoginAsync(normalizedLogin, cancellationToken);
                if (existingUserByLogin is not null && existingUserByLogin.Id != currentUser.Id)
                    throw new AppException(UserErrors.LoginAlreadyExists);
                currentUser.ChangeLogin(update.Login);
            }
        }

        if (!string.IsNullOrWhiteSpace(update.Email))
        {
            string normalizedEmail = update.Email.Trim().ToLowerInvariant();
            if(!string.Equals(normalizedEmail, currentUser.Email, StringComparison.OrdinalIgnoreCase))
            {
                User? existingUserByEmail = await _userRepository.GetByEmailAsync(normalizedEmail, cancellationToken);
                if (existingUserByEmail is not null && existingUserByEmail.Id != update.Id)
                    throw new AppException(UserErrors.EmailAlreadyExists);
                currentUser.ChangeEmail(update.Email);
            }
        }

        await _userRepository.SaveChangesAsync(cancellationToken);

        return MapToUserResponseDto(currentUser);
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

    public async Task<UserResponseDto> ChangeRole(Guid targetUserId, UserRole userRole, Guid currentAdminId,
        CancellationToken cancellationToken = default)
    {
        if (targetUserId == currentAdminId)
            throw new AppException(UserErrors.CannotChangeOwnRole);

        User targetUser = await GetUserOrThrowAsync(targetUserId, cancellationToken);
        targetUser.ChangeRole(userRole);
        await _userRepository.SaveChangesAsync(cancellationToken);
        return MapToUserResponseDto(targetUser);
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

    public async Task<UserResponseDto> ValidateCredentialsAsync(LoginRequestDto loginRequestDto,
        CancellationToken cancellationToken = default)
    {
        User? user = await _userRepository.GetByLoginOrEmailAsync(loginRequestDto.LoginOrEmail, cancellationToken);
        if (user is null)
            throw new AppException(UserErrors.InvalidLoginOrEmail);

        if (_passwordHasher.Verify(loginRequestDto.Password, user.PasswordHash) == false)
            throw new AppException(UserErrors.InvalidPassword);

        return MapToUserResponseDto(user);
    }

    private async Task<User> GetUserOrThrowAsync(Guid id, CancellationToken cancellationToken = default)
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
            user.Email,
            user.UserRole
        );
    }
}