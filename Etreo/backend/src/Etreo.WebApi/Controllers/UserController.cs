using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Services;
using Etreo.WebApi.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UserController : ControllerBase
{
    private readonly UserService _userService;

    public UserController(UserService userService)
    {
        _userService = userService;
    }

    [HttpPut]
    public async Task<ActionResult<UserResponseDto>> Update([FromBody] UpdateUserProfileDto update,
        CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _userService.UpdateAsync(currentUserId, update, cancellationToken);
        return Ok(result);
    }

    [HttpPost("change-password")]
    public async Task<ActionResult<UserResponseDto>> ChangePassword([FromBody] ChangePasswordDto changePassword, CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _userService.ChangePasswordAsync(currentUserId, changePassword, cancellationToken);
        return Ok(result);
    }
    
    [HttpPost("deactivate")]
    public async Task<ActionResult> Deactivate(CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        await _userService.DeactivateProfileAsync(currentUserId, cancellationToken);
        return NoContent();
    }
    
    [HttpPost("recover")]
    public async Task<ActionResult> Recover(CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        await _userService.RecoverProfileAsync(currentUserId, cancellationToken);
        return NoContent();
    }
    
    [HttpDelete]
    public async Task<ActionResult> Delete(CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        await _userService.DeleteProfileAsync(currentUserId, cancellationToken);
        return NoContent();
    }
}