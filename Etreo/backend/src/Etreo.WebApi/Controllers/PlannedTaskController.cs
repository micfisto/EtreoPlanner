using Etreo.Application.DTOs.PlannedTaskDtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Etreo.Application.Services;
using Etreo.WebApi.Extensions;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PlannedTaskController : ControllerBase
{
    private readonly PlannedTaskService _plannedTaskService;

    public PlannedTaskController(PlannedTaskService plannedTaskService)
    {
        _plannedTaskService = plannedTaskService;
    }

    [HttpPost]
    public async Task<ActionResult<PlannedTaskResponseDto>> Create(
        [FromBody] PlannedTaskRequestDto request, CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _plannedTaskService.CreateAsync(currentUserId, request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<PlannedTaskResponseDto>> Update(Guid id,
        [FromBody] UpdatePlannedTaskDto update, CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _plannedTaskService.UpdateAsync(id, currentUserId, update, cancellationToken);
        return Ok(result);
    }

    [HttpPut("{id:guid}/complete")]
    public async Task<ActionResult<PlannedTaskResponseDto>> Complete(Guid id,
        [FromBody] CompletionDetailsDto completionDetails, CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _plannedTaskService.CompleteAsync(id, currentUserId, completionDetails, cancellationToken);
        return Ok(result);
    }

    [HttpPut("{id:guid}/update-completion-details")]
    public async Task<ActionResult<PlannedTaskResponseDto>> UpdateCompletionDetails(Guid id,
        [FromBody] CompletionDetailsDto completionDetails, CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _plannedTaskService.UpdateCompletionDetailsAsync(id, currentUserId, completionDetails, cancellationToken);
        return Ok(result);
    }
    
    [HttpPost("{id:guid}/reopen")]
    public async Task<ActionResult<PlannedTaskResponseDto>> Reopen(Guid id, CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _plannedTaskService.ReopenAsync(id, currentUserId, cancellationToken);
        return Ok(result);
    }
    
    [HttpPost("{id:guid}/cancel")]
    public async Task<ActionResult<PlannedTaskResponseDto>> Cancel(Guid id, CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        var result = await _plannedTaskService.CancelAsync(id, currentUserId, cancellationToken);
        return Ok(result);
    }
    
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        await _plannedTaskService.DeleteAsync(id, currentUserId, cancellationToken);
        return NoContent();
    }
}