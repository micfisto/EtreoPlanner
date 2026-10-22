using Etreo.Application.DTOs.EventDtos;
using Etreo.Application.Services;
using Etreo.WebApi.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EventController : ControllerBase
{
    private readonly EventService _eventService;

    public EventController(EventService eventService)
    {
        _eventService = eventService;
    }

    [HttpPost]
    public async Task<ActionResult<EventResponseDto>> Create([FromBody] EventRequestDto request,
        CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _eventService.CreateAsync(currentUserId, request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<EventResponseDto>> Update(Guid id, [FromBody] EventRequestDto request,
        CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _eventService.UpdateAsync(id, currentUserId, request, cancellationToken);
        return Ok(result);
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        await _eventService.DeleteAsync(id, currentUserId, cancellationToken);
        return NoContent();
    } 
}