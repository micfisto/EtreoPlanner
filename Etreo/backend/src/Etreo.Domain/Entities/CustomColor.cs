using System.Text.RegularExpressions;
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
        Code = ValidateCode(code);
        Value = ValidateValue(value);
    }

    public void ChangeCode(string code)
    {
        Code = ValidateCode(code);
    }
    
    public void ChangeValue(string value)
    {
        Value = ValidateValue(value);
    }
    
    private static string ValidateCode(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            throw new DomainException(GeneralErrors.CodeEmpty);

        code = code.Trim();

        if (code.Length < 2)
            throw new DomainException(GeneralErrors.CodeTooShort);

        if (code.Length > 50)
            throw new DomainException(GeneralErrors.CodeTooLong);
        
        if(!CodeRegex.IsMatch(code))
            throw new DomainException(GeneralErrors.CodeInvalid);
        
        return code;
    }

    private static string ValidateValue(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new DomainException(CustomColorErrors.ValueEmpty);

        value = value.Trim();
        
        if (value.Length < 7)
            throw new DomainException(CustomColorErrors.ValueTooShort);

        if (value.Length > 7)
            throw new DomainException(CustomColorErrors.ValueTooLong);

        if (!ValueRegex.IsMatch(value))
            throw new DomainException(CustomColorErrors.ValueInvalid);

        return value;
    }
}