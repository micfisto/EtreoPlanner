using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly UserService _userService;
    private readonly AuthService _authService;

    public AuthController(UserService userService, AuthService authService)
    {
        _userService = userService;
        _authService = authService;
    }

    [HttpPost("register")]
    [EnableRateLimiting("AuthPolicy")]
    public async Task<ActionResult<AuthResponseDto>> Create(
        [FromBody] CreateUserDto create,
        CancellationToken cancellationToken)
    {
        var userDto = await _userService.CreateAsync(create, cancellationToken);
        var (accessToken, refreshToken, _) =
            await _authService.GenerateTokensForNewUserAsync(userDto, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, new AuthResponseDto(accessToken, refreshToken, userDto));
    }

    [HttpPost("auth")]
    [EnableRateLimiting("AuthPolicy")]
    public async Task<ActionResult<AuthResponseDto>> Authenticate([FromBody] LoginRequestDto request,
        CancellationToken cancellationToken)
    {
        var (accessToken, refreshToken, userDto) = await _authService.LoginAsync(request, cancellationToken);
        return Ok(new AuthResponseDto(accessToken, refreshToken, userDto));
    }

    [HttpPost("refresh")]
    public async Task<ActionResult> Refresh([FromBody] RefreshTokenRequestDto request,
        CancellationToken cancellationToken)
    {
        var (accessToken, refreshToken) = await _authService.RefreshTokenAsync(request.RefreshToken, cancellationToken);
        return Ok(new { AccessToken = accessToken, RefreshToken = refreshToken });
    }
    
    [HttpPost("logout")]
    public async Task<ActionResult> Logout([FromBody] RefreshTokenRequestDto request, CancellationToken cancellationToken)
    {
        await _authService.RevokeTokenAsync(request.RefreshToken, cancellationToken);
        return NoContent();
    }
}