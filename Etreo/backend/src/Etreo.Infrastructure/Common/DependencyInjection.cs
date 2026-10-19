using Etreo.Infrastructure.Authentification;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Etreo.Infrastructure.Common;

public static class DependencyInjection
{
  public static IServiceCollection InfrastructureService(this IServiceCollection services, IConfiguration configuration)
  {
      services.Configure<JwtSettings>(configuration.GetSection("JwtSettings"));
      services.AddScoped<JwtTokenGenerator>();

      return services;
  }
}