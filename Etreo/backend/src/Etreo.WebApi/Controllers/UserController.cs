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
    public async Task<ActionResult<UserResponseDto>> UpdateUser(
        Guid id,
        [FromBody] UpdateUserProfileDto updateUserDto,
        CancellationToken cancellationToken)
    {
        var target = new UpdateUserProfileDto(id, updateUserDto.Login, updateUserDto.Username, updateUserDto.Email);
        var result = await _userService.UpdateUserProfileAsync(target, cancellationToken);
        return StatusCode(StatusCodes.Status200OK, result);
    }

    [HttpPost("{id:guid}/change-password")]
    public async Task<ActionResult<UserResponseDto>> ChangePassword(Guid id,
        [FromBody] ChangePasswordDto changePasswordDto, CancellationToken cancellationToken)
    {
        var target = new ChangePasswordDto(id, changePasswordDto.OldPassword, changePasswordDto.NewPassword);
        var result = await _userService.ChangePasswordAsync(target, cancellationToken);
        return StatusCode(StatusCodes.Status200OK, result);
    }
    
    [HttpPost("{id:guid}/deactivate")]
    public async Task<ActionResult> DeactivateProfile(Guid id, CancellationToken cancellationToken)
    {
        await _userService.DeactivateProfileAsync(id, cancellationToken);
        return NoContent();
    }
    
    [HttpPost("{id:guid}/recover")]
    public async Task<ActionResult> RecoverProfile(Guid id, CancellationToken cancellationToken)
    {
        await _userService.RecoverProfileAsync(id, cancellationToken);
        return NoContent();
    }
    
    [HttpDelete("{id:guid}/delete")]
    public async Task<ActionResult> DeleteProfile(Guid id, CancellationToken cancellationToken)
    {
        await _userService.DeleteProfileAsync(id, cancellationToken);
        return NoContent();
    }
}