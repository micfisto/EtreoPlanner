using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly UserService _userService;

    public AuthController(UserService userService)
    {
        _userService = userService;
    }

    [HttpPost("register")]
    public async Task<ActionResult<UserResponseDto>> CreateUser(
        [FromBody] CreateUserDto createUserDto,
        CancellationToken cancellationToken)
    {
        var result = await _userService.CreateUserAsync(createUserDto, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, result);
    }
}