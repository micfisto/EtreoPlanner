using System.Security.Claims;
using Etreo.Domain.Errors;
using Etreo.WebApi.Errors;

namespace Etreo.WebApi.Extensions;

public static class ClaimsPrincipalExtensions
{
    public static Guid GetUserId(this ClaimsPrincipal user)
    {
        var claimValue = user.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(claimValue) || !Guid.TryParse(claimValue, out var currentUserId))
            throw new WebApiException(GeneralErrors.Unauthorized);
        return currentUserId;
    }
}