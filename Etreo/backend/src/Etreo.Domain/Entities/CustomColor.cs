using System.Text.RegularExpressions;
using Etreo.Domain.Common;
using Etreo.Domain.Constants;
using Etreo.Domain.Errors;

namespace Etreo.Domain.Entities;

public class CustomColor
{
    public Guid Id { get; private set; }
    public string Code { get; private set; }
    public string Value { get; private set; }

    private static readonly Regex CodeRegex = new(@"^[a-z0-9-_]+$");
    private static readonly Regex ValueRegex = new(@"^#[0-9a-fA-F]+$");

    public CustomColor(string code, string value)
    {
        Id = Guid.NewGuid();
        Code = DomainValidators.ValidateCode(code, CodeRegex);
        Value = ValidateValue(value);
    }

    public void ChangeCode(string code)
    {
        Code = DomainValidators.ValidateCode(code, CodeRegex);
    }
    
    public void ChangeValue(string value)
    {
        Value = ValidateValue(value);   
    }

    private static string ValidateValue(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new DomainException(CustomColorErrors.ValueEmpty);

        value = value.Trim();
        
        if (value.Length < GeneralConstants.ValueLength)
            throw new DomainException(CustomColorErrors.ValueTooShort);

        if (value.Length > GeneralConstants.ValueLength)
            throw new DomainException(CustomColorErrors.ValueTooLong);

        if (!ValueRegex.IsMatch(value))
            throw new DomainException(CustomColorErrors.ValueInvalid);

        return value;
    }
}