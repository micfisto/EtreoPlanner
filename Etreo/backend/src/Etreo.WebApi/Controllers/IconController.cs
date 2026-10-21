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
      var result = await _iconService.CreateIconAsync(request, cancellationToken);
      return StatusCode(StatusCodes.Status201Created, result);
   }

   [HttpPut("{id:guid}")]
   public async Task<ActionResult<IconResponseDto>> Update( Guid id, 
      [FromBody] UpdateIconDto updateDto, CancellationToken cancellationToken)
   {
      var result = await _iconService.UpdateIconAsync(id, updateDto, cancellationToken);
      return Ok(result);
   }
    
   [HttpDelete("{id:guid}")]
   public async Task<ActionResult> Delete(Guid id, CancellationToken cancellationToken)
   {
      await _iconService.DeleteIconAsync(id, cancellationToken);
      return NoContent();
   }
}