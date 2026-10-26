using Etreo.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Etreo.Infrastructure.Persistence.Context;

public class AppDbContext:DbContext
{
    public DbSet<CustomColor> CustomColors => Set<CustomColor>();
    public DbSet<Event> Events => Set<Event>();
    public DbSet<Icon> Icons => Set<Icon>();
    public DbSet<PlannedTask> PlannedTasks => Set<PlannedTask>();
    public DbSet<Reminder> Reminders => Set<Reminder>();
    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
        
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}