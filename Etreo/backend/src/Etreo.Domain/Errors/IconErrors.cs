namespace Etreo.Domain.Errors;

public class IconErrors
{
   public static readonly Error FilePathEmpty = new("icon.file_path_empty");
   public static readonly Error FilePathInvalid = new("icon.file_path_invalid");
   public static readonly Error FilePathTooLong = new("icon.file_path_too_long");
}