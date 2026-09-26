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
        User? user = await _userRepository.GetByIdAsync(updateDto.Id, cancellationToken);
        if (user is null)
            throw new AppException(GeneralErrors.NotFoundFor<User>());
        if (!string.IsNullOrWhiteSpace(updateDto.Login))
            user.ChangeLogin(updateDto.Login);

        if (!string.IsNullOrWhiteSpace(updateDto.Username))
            user.ChangeUsername(updateDto.Username);

        if (!string.IsNullOrWhiteSpace(updateDto.Email))
            user.ChangeEmail(updateDto.Email);

        await _userRepository.SaveChangesAsync(cancellationToken);

        return MapToUserResponseDto(user);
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