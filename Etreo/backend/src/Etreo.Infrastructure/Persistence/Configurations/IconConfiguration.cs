using Etreo.Domain.Constants;
using Etreo.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Etreo.Infrastructure.Persistence.Configurations;

public class IconConfiguration:IEntityTypeConfiguration<Icon>
{
    public void Configure(EntityTypeBuilder<Icon> builder)
    {
        builder.HasKey(icon => icon.Id);
        
        builder.Property(icon => icon.Code).IsRequired().HasMaxLength(GeneralConstants.MaxCodeLength);
        builder.HasIndex(icon => icon.Code).IsUnique();
        
        builder.Property(icon => icon.FilePath).IsRequired().HasMaxLength(GeneralConstants.MaxFilePathLength);
    }
}