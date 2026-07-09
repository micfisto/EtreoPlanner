namespace Etreo.Domain.Errors;

public class UserErrors
{
    public static readonly Error NoLogin = new("user.no_login");
    public static readonly Error NpPassword =  new("user.np_password");
}