using Etreo.Application.DTOs.CustomColorDtos;
using Etreo.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class CustomColorController : ControllerBase
{
    private readonly CustomColorService _customColorService;

    public CustomColorController(CustomColorService customColorService)
    {
        _customColorService = customColorService;
    }

    [HttpPost]
    public async Task<ActionResult<CustomColorResponseDto>> Create(
        [FromBody] CustomColorRequestDto request, CancellationToken cancellationToken = default)
    {
        var result = await _customColorService.CreateCustomColorAsync(request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CustomColorResponseDto>> Update( Guid id, 
        [FromBody] UpdateCustomColorDto updateDto, CancellationToken cancellationToken)
    {
        var result = await _customColorService.UpdateCustomColorAsync(id, updateDto, cancellationToken);
        return Ok(result);
    }
    
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _customColorService.DeleteCustomColorAsync(id, cancellationToken);
        return NoContent();
    }
}