using System.Net;
using System.Text.Json;
using Etreo.Application.Errors;
using Etreo.Domain.Errors;
using Etreo.WebApi.Errors;
using Microsoft.EntityFrameworkCore;

namespace Etreo.WebApi.Middlewares;

public class ExceptionHandlerMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlerMiddleware> _logger;

    public ExceptionHandlerMiddleware(RequestDelegate next, ILogger<ExceptionHandlerMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception exception)
        {
            _logger.LogError(exception, "Caught exception: {Message}", exception.Message);
            await HandlerExceptionAsync(context, exception);
        }
    }

    private async Task HandlerExceptionAsync(HttpContext context, Exception exception)
    {
        var statusCode = HttpStatusCode.InternalServerError;
        string errorCode = "server_error";

        switch (exception)
        {
            case AppException appException:
                errorCode = appException.Error.Code;
                statusCode = MapCodeToStatusCode(errorCode);
                break;
            case DomainException domainException:
                errorCode = domainException.Error.Code;
                statusCode = MapCodeToStatusCode(errorCode);
                break;
            case WebApiException webApiException:
                errorCode = webApiException.Error.Code;
                statusCode = HttpStatusCode.Unauthorized;
                break;
            case DbUpdateConcurrencyException:
                errorCode = "concurrency_conflict";
                statusCode = HttpStatusCode.Conflict;
                break;
        }

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;

        var response = new
        {
            status = (int)statusCode,
            error = errorCode
        };

        var jsonResponse = JsonSerializer.Serialize(response);
        await context.Response.WriteAsync(jsonResponse);
    }

    private HttpStatusCode MapCodeToStatusCode(string errorCode)
    {
        if (errorCode.Contains("not_found", StringComparison.OrdinalIgnoreCase))
            return HttpStatusCode.NotFound;

        if (errorCode.Contains("access_denied", StringComparison.OrdinalIgnoreCase) ||
            errorCode.Contains("forbidden", StringComparison.OrdinalIgnoreCase))
            return HttpStatusCode.Forbidden;

        return HttpStatusCode.BadRequest;
    }
}