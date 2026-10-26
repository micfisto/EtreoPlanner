using Etreo.Domain.Constants;
using Etreo.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Etreo.Infrastructure.Persistence.Configurations;

public class EventConfiguration:IEntityTypeConfiguration<Event>
{
    public void Configure(EntityTypeBuilder<Event> builder)
    {
        builder.HasKey(@event => @event.Id);
        
        builder.Property(@event => @event.Title).IsRequired().HasMaxLength(GeneralConstants.MaxTitleLength);
        builder.Property(@event => @event.StartAt).IsRequired();

        builder.Property(@event => @event.UpdatedAt).IsConcurrencyToken();
        
        builder.HasOne<User>()
            .WithMany(user => user.Events)
            .HasForeignKey(@event => @event.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne<CustomColor>().WithMany().HasForeignKey(@event => @event.ColorId)
            .OnDelete(DeleteBehavior.SetNull);
        
        builder.HasOne<Icon>().WithMany().HasForeignKey(@event => @event.IconId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}