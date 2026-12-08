using System.Text.RegularExpressions;

namespace Etreo.Domain.Constants;

public static class GeneralConstants
{
    public const int MaxTitleLength = 80;
    public const int MaxDescriptionLength = 400;
    public const int MaxLocationLength = 100;
    
    public const int MinCodeLength = 2;
    public const int MaxCodeLength = 50;
    
    public const int HexCodeLength = 7;

    public static readonly Regex IconCodeRegex = new(@"^[a-z0-9-_]+$", RegexOptions.Compiled);
    public static readonly Regex HexRegex = new(@"^#[0-9A-Fa-f]{6}$", RegexOptions.Compiled);
}