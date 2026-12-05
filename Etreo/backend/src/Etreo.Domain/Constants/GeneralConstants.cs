using System.Text.RegularExpressions;

namespace Etreo.Domain.Constants;

public static class GeneralConstants
{
    public const int MaxTitleLength = 200;
    public const int MaxDescriptionLength = 800;
    
    public const int MinCodeLength = 2;
    public const int MaxCodeLength = 50;
    
    public const int ValueLength = 7;
    
    public const int MaxFilePathLength = 254;

    public static readonly Regex CodeRegex = new(@"^[a-z0-9-_]+$", RegexOptions.Compiled);
}