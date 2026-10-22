using System.Security.Claims;
using Etreo.Application.DTOs.UserDtos;
using Etreo.Application.Services;
using Etreo.WebApi.Extensions;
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
        [FromBody] ChangeUserRoleDto role, CancellationToken cancellationToken)
    {
        var currentAdminId = User.GetUserId();
        var result = await _userService.ChangeRole(id, role.NewRole, currentAdminId, cancellationToken);
        return Ok(result);
    }
}