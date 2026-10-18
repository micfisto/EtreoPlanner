using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private readonly UserService _userService;

    public UserController(UserService userService)
    {
        _userService = userService;
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<UserResponseDto>> UpdateUser(
        Guid id,
        [FromBody] UpdateUserProfileDto updateUserDto,
        CancellationToken cancellationToken)
    {
        var target = new UpdateUserProfileDto(id, updateUserDto.Login, updateUserDto.Username, updateUserDto.Email);
        var result = await _userService.UpdateUserProfileAsync(target, cancellationToken);
        return StatusCode(StatusCodes.Status200OK, result);
    }
    
    
}