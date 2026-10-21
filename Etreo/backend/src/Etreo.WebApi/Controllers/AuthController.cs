using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Services;
using Etreo.Infrastructure.Authentification;
using Microsoft.AspNetCore.Mvc;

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
    public async Task<ActionResult<AuthResponseDto>> CreateUser(
        [FromBody] CreateUserDto createUserDto,
        CancellationToken cancellationToken)
    {
        var user = await _userService.CreateUserAsync(createUserDto, cancellationToken);
        var token = _jwtTokenGenerator.GenerateToken(user.Id, user.Email, user.Username);
        return StatusCode(StatusCodes.Status201Created, new AuthResponseDto(token, user));
    }

    [HttpPost("auth")]
    public async Task<ActionResult<AuthResponseDto>> Authentificate([FromBody] LoginRequestDto loginRequestDto,
        CancellationToken cancellationToken)
    {
        var user = await _userService.ValidateCredentialsAsync(loginRequestDto, cancellationToken);
        
        var token = _jwtTokenGenerator.GenerateToken(user.Id, user.Email, user.Username);
        return StatusCode(StatusCodes.Status200OK, new AuthResponseDto(token, user));
    }
    
    /*
     TODO:
     - Logout?
     - Chek password in Auth?
     - Change user role?
     
     */   
}