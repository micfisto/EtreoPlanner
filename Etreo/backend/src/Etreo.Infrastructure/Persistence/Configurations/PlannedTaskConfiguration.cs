using Etreo.Domain.Constants;
using Etreo.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Etreo.Infrastructure.Persistence.Configurations;

public class PlannedTaskConfiguration : IEntityTypeConfiguration<PlannedTask>
{
    public void Configure(EntityTypeBuilder<PlannedTask> builder)
    {
        builder.HasKey(task => task.Id);

        builder.Property(task => task.Title).IsRequired().HasMaxLength(GeneralConstants.MaxTitleLength);
        builder.Property(task => task.Status).IsRequired();
        builder.Property(task => task.Priority).IsRequired();
        builder.Property(task => task.CreatedAt).IsRequired();
        
        builder.Property(task => task.UpdatedAt).IsConcurrencyToken();

        builder.HasOne<User>()
            .WithMany(user => user.PlannedTasks)
            .HasForeignKey(task => task.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne<CustomColor>().WithMany().HasForeignKey(task => task.ColorId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne<Icon>().WithMany().HasForeignKey(task => task.IconId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}