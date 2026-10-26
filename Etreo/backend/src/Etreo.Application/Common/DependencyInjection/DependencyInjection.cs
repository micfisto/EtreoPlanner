using Etreo.Application.Services;
using Microsoft.Extensions.DependencyInjection;

namespace Etreo.Application.Common.DependencyInjection;

public static class DependencyInjection
{
    public static IServiceCollection AddApplicationService(this IServiceCollection services)
    {
        services.AddScoped<CustomColorService>();
        services.AddScoped<EventService>();
        services.AddScoped<IconService>();
        services.AddScoped<ReminderService>();
        services.AddScoped<PlannedTaskService>();
        services.AddScoped<UserService>();
        services.AddScoped<AuthService>();

        return services;
    }
}