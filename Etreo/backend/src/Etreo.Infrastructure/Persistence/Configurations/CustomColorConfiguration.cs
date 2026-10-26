using Etreo.Domain.Constants;
using Etreo.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Etreo.Infrastructure.Persistence.Configurations;

public class CustomColorConfiguration :IEntityTypeConfiguration<CustomColor>
{
    public void Configure(EntityTypeBuilder<CustomColor> builder)
    {
        builder.HasKey(color => color.Id);
        
        builder.Property(color => color.Code).IsRequired().HasMaxLength(GeneralConstants.MaxCodeLength);
        builder.HasIndex(color => color.Code).IsUnique();
        
        builder.Property(color => color.Value).IsRequired().HasMaxLength(GeneralConstants.ValueLength);
    }
}