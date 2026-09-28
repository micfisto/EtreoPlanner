using System.Text.RegularExpressions;
using Etreo.Domain.Errors;

namespace Etreo.Domain.Entities;

public class Icon
{
    public Guid Id { get; private set; }
    public string Code { get; private set; }
    public string FilePath { get; private set; }

    private static readonly Regex CodeRegex = new(@"^[a-z0-9-_]+$");

    public Icon(string code, string filePath)
    {
        Id = Guid.NewGuid();
        Code = ValidateCode(code);
        FilePath = ValidateFilePath(filePath);
    }

    public void ChangeCode(string code)
    {
        Code = ValidateCode(code);
    }

    public void ChangeFilePath(string filePath)
    {
        FilePath = ValidateFilePath(filePath);
    }
    
    private static string ValidateFilePath(string filePath)
    {
        if (string.IsNullOrWhiteSpace(filePath))
            throw new DomainException(IconErrors.FilePathEmpty);

        filePath = filePath.Trim();

        if (filePath.Length > 254)
            throw new DomainException(IconErrors.FilePathTooLong);
        
        if (!filePath.EndsWith(".svg", StringComparison.OrdinalIgnoreCase))
            throw new DomainException(IconErrors.FilePathInvalid);
        
        return filePath;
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

        if (!CodeRegex.IsMatch(code))
            throw new DomainException(GeneralErrors.CodeInvalid);

        return code;
    }
}