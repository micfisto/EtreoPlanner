using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Services;
using Etreo.Infrastructure.Authentification;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly UserService _userService;
    private readonly JwtTokenGenerator _jwtTokenGenerator;

    public AuthController(UserService userService, JwtTokenGenerator jwtTokenGenerator)
    {
        _userService = userService;
        _jwtTokenGenerator = jwtTokenGenerator;
    }

    [HttpPost("register")]
    [EnableRateLimiting("AuthPolicy")]
    public async Task<ActionResult<AuthResponseDto>> Create(
        [FromBody] CreateUserDto create,
        CancellationToken cancellationToken)
    {
        var user = await _userService.CreateAsync(create, cancellationToken);
        var token = _jwtTokenGenerator.GenerateToken(user.Id, user.Email, user.Username, user.UserRole.ToString());
        return StatusCode(StatusCodes.Status201Created, new AuthResponseDto(token, user));
    }

    [HttpPost("auth")]
    [EnableRateLimiting("AuthPolicy")]
    public async Task<ActionResult<AuthResponseDto>> Authenticate([FromBody] LoginRequestDto request,
        CancellationToken cancellationToken)
    {
        var user = await _userService.ValidateCredentialsAsync(request, cancellationToken);
        var token = _jwtTokenGenerator.GenerateToken(user.Id, user.Email, user.Username, user.UserRole.ToString());
        return Ok(new AuthResponseDto(token, user));
    }
}