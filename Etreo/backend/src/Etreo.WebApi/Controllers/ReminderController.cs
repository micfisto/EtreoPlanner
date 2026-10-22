using Etreo.Application.DTOs.EventDtos;
using Etreo.Application.DTOs.ReminderDtos;
using Etreo.Application.Services;
using Etreo.WebApi.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReminderController:ControllerBase
{
    private readonly ReminderService _reminderService;

    public ReminderController(ReminderService reminderService)
    {
        _reminderService = reminderService;
    }
    
    [HttpPost]
    public async Task<ActionResult<ReminderResponseDto>> Create([FromBody] ReminderRequestDto request,
        CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _reminderService.CreateAsync(currentUserId, request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ReminderResponseDto>> Update(Guid id, [FromBody] ReminderRequestDto request,
        CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _reminderService.UpdateAsync(id, currentUserId, request, cancellationToken);
        return Ok(result);
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        await _reminderService.DeleteAsync(id, currentUserId, cancellationToken);
        return NoContent();
    }
}