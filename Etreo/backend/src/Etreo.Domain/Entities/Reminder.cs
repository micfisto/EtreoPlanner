using Etreo.Domain.Common;
using Etreo.Domain.Constants;

namespace Etreo.Domain.Entities;

public class Reminder
{
    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Title { get; private set; }
    public string? Description { get; private set; }
    public DateTime RemindAt { get; private set; }
    public string? IconCode { get; private set; }
    public string? ColorCode { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public Reminder(Guid userId, string title, string? description, DateTime remindAt, string? iconCode,
        string? colorCode)
    {
        UserId = DomainValidators.ValidateUserId(userId);
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        RemindAt = DomainValidators.ValidateNotDefault(remindAt);

        IconCode = DomainValidators.ValidateCode(iconCode, GeneralConstants.IconCodeRegex, GeneralConstants.MaxCodeLength, GeneralConstants.MinCodeLength);
        ColorCode = DomainValidators.ValidateCode(colorCode, GeneralConstants.HexRegex, GeneralConstants.HexCodeLength);

        Id = Guid.NewGuid();
        Touch();
    }

    private void Touch()
    {
        UpdatedAt = DateTime.UtcNow;
    }

    public void UpdateReminder(string title, string? description, DateTime remindAt, string? iconCode,
        string? colorCode)
    {
        Title = DomainValidators.ValidateTitle(title);
        Description = DomainValidators.ValidateDescription(description);
        RemindAt = DomainValidators.ValidateNotDefault(remindAt);
        
        IconCode = DomainValidators.ValidateCode(iconCode, GeneralConstants.IconCodeRegex, GeneralConstants.MaxCodeLength, GeneralConstants.MinCodeLength);
        ColorCode = DomainValidators.ValidateCode(colorCode, GeneralConstants.HexRegex, GeneralConstants.HexCodeLength);

        Touch();
    }
}