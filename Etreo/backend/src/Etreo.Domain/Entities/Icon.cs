using System.Text.RegularExpressions;
using Etreo.Domain.Common;
using Etreo.Domain.Constants;
using Etreo.Domain.Errors;

namespace Etreo.Domain.Entities;

public class Icon
{
    public Guid Id { get; private set; }
    public string Code { get; private set; }
    public string FilePath { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    private static readonly Regex CodeRegex = new(@"^[a-z0-9-_]+$");

    public Icon(string code, string filePath)
    {
        Id = Guid.NewGuid();
        Code = DomainValidators.ValidateCode(code, CodeRegex);
        FilePath = ValidateFilePath(filePath);
    }

    public void ChangeCode(string code)
    {
        Code = DomainValidators.ValidateCode(code, CodeRegex);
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

        if (filePath.Length > GeneralConstants.MaxFilePathLength)
            throw new DomainException(IconErrors.FilePathTooLong);
        
        if (!filePath.EndsWith(".svg", StringComparison.OrdinalIgnoreCase))
            throw new DomainException(IconErrors.FilePathInvalid);
        
        return filePath;
    }
}