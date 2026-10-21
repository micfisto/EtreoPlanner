using System.Security.Claims;
using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly UserService _userService;

    public AdminController(UserService userService)
    {
        _userService = userService;
    }

    [HttpPost("users/{id:guid}/role")]
    public async Task<ActionResult<UserResponseDto>> ChangeRole(Guid id,
        [FromBody] ChangeUserRoleDto changeUserRoleDto, CancellationToken cancellationToken)
    {
        var currentAdminIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(currentAdminIdClaim, out var currentAdminId))
            return Unauthorized();

        var result = await _userService.ChangeRole(id, changeUserRoleDto.NewRole, currentAdminId, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, result);
    }
}