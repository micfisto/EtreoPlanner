using Etreo.Domain.Errors;

namespace Etreo.Application.Errors;

public class AppException : Exception
{
    public Error Error { get; }

    public AppException(Error error) : base(error.Code)
    {
        Error = error;
    }
}