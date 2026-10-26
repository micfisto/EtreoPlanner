using Etreo.Application.Common.Interfaces;
using Etreo.Infrastructure.Authentification;
using Etreo.Infrastructure.Persistence.Context;
using Etreo.Infrastructure.Persistence.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.EntityFrameworkCore;

namespace Etreo.Infrastructure.Common;

public static class DependencyInjection
{
    public static IServiceCollection InfrastructureService(this IServiceCollection services,
        IConfiguration configuration)
    {
        var provider = configuration["DatabaseProvider"] ?? "Sqlite";
        var connectionString = configuration.GetConnectionString("DefaultConnection");

        services.AddDbContext<AppDbContext>(options =>
        {
            if (provider.Equals("Postgres", StringComparison.OrdinalIgnoreCase))
                options.UseNpgsql(connectionString);
            else
                options.UseSqlite(connectionString);
        });

        services.Configure<JwtSettings>(configuration.GetSection("JwtSettings"));
        services.AddScoped<JwtTokenGenerator>();
        services.AddScoped<RefreshTokenGenerator>();
        services.AddScoped<IPasswordHasher, PasswordHasher>();

        services.AddScoped<ICustomColorRepository, CustomColorRepository>();
        services.AddScoped<IEventRepository, EventRepository>();
        services.AddScoped<IIconRepository, IconRepository>();
        services.AddScoped<IReminderRepository, ReminderRepository>();
        services.AddScoped<IPlannedTaskRepository, PlannedTaskRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();

        return services;
    }
}