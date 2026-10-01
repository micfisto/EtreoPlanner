using Etreo.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace Etreo.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CustomColorController : ControllerBase
{
    private readonly CustomColorService _customColorService;

    public CustomColorController(CustomColorService customColorService)
    {
        _customColorService = customColorService;
    }
}