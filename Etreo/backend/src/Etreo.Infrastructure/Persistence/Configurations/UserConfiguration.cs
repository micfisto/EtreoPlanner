using Etreo.Domain.Constants;
using Etreo.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Etreo.Infrastructure.Persistence.Configurations;

public class UserConfiguration:IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasKey(user => user.Id);

        builder.Property(user => user.Login).IsRequired().HasMaxLength(UserConstants.MaxLoginLength);
        builder.HasIndex(user => user.Login).IsUnique();
        
        builder.Property(user => user.Email).IsRequired().HasMaxLength(UserConstants.MaxEmailLength);
        builder.HasIndex(user => user.Email).IsUnique();

        builder.Property(user => user.Username).IsRequired().HasMaxLength(UserConstants.MaxUsernameLength); 
        builder.Property(user => user.PasswordHash).IsRequired();
    }
}