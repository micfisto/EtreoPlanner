using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Services;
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

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<UserResponseDto>> Update(
        Guid id,
        [FromBody] UpdateUserProfileDto updateUserDto,
        CancellationToken cancellationToken)
    {
        var result = await _userService.Update(id, updateUserDto, cancellationToken);
        return StatusCode(StatusCodes.Status200OK, result);
    }

    [HttpPost("{id:guid}/change-password")]
    public async Task<ActionResult<UserResponseDto>> ChangePassword(Guid id,
        [FromBody] ChangePasswordDto changePasswordDto, CancellationToken cancellationToken)
    {
        var result = await _userService.ChangePasswordAsync(id, changePasswordDto, cancellationToken);
        return StatusCode(StatusCodes.Status200OK, result);
    }
    
    [HttpPost("{id:guid}/deactivate")]
    public async Task<ActionResult> Deactivate(Guid id, CancellationToken cancellationToken)
    {
        await _userService.DeactivateProfileAsync(id, cancellationToken);
        return NoContent();
    }
    
    [HttpPost("{id:guid}/recover")]
    public async Task<ActionResult> Recover(Guid id, CancellationToken cancellationToken)
    {
        await _userService.RecoverProfileAsync(id, cancellationToken);
        return NoContent();
    }
    
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _userService.DeleteProfileAsync(id, cancellationToken);
        return NoContent();
    }
}