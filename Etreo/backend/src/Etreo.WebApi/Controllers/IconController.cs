using Etreo.Application.DTOs.IconDtos;
using Etreo.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]

public class IconController:ControllerBase
{
   private readonly IconService _iconService;

   public IconController(IconService iconService)
   {
      _iconService = iconService;
   }
   
   [HttpPost]
   public async Task<ActionResult<IconResponseDto>> Create(
      [FromBody] IconRequestDto request, CancellationToken cancellationToken = default)
   {
      var result = await _iconService.CreateAsync(request, cancellationToken);
      return StatusCode(StatusCodes.Status201Created, result);
   }

   [HttpPut("{id:guid}")]
   public async Task<ActionResult<IconResponseDto>> Update( Guid id, 
      [FromBody] UpdateIconDto update, CancellationToken cancellationToken)
   {
      var result = await _iconService.UpdateAsync(id, update, cancellationToken);
      return Ok(result);
   }
    
   [HttpDelete("{id:guid}")]
   public async Task<ActionResult> Delete(Guid id, CancellationToken cancellationToken)
   {
      await _iconService.DeleteAsync(id, cancellationToken);
      return NoContent();
   }
}