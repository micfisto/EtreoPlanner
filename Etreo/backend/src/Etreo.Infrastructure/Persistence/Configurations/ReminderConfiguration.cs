using Etreo.Domain.Constants;
using Etreo.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Etreo.Infrastructure.Persistence.Configurations;

public class ReminderConfiguration : IEntityTypeConfiguration<Reminder>
{
    public void Configure(EntityTypeBuilder<Reminder> builder)
    {
        builder.HasKey(reminder => reminder.Id);

        builder.Property(reminder => reminder.Title).IsRequired().HasMaxLength(GeneralConstants.MaxTitleLength);
        builder.Property(reminder => reminder.RemindAt).IsRequired();

        builder.Property(reminder => reminder.UpdatedAt).IsConcurrencyToken();
        
        builder.HasOne<User>()
            .WithMany(user => user.Reminders)
            .HasForeignKey(reminder => reminder.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne<CustomColor>().WithMany().HasForeignKey(reminder => reminder.ColorId)
            .OnDelete(DeleteBehavior.SetNull);
        
        builder.HasOne<Icon>().WithMany().HasForeignKey(reminder => reminder.IconId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}