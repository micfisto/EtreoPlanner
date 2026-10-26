using Etreo.Domain.Errors;

namespace Etreo.Application.Errors;

public class UnauthorizedAccessException : Exception
{
    public Error Error { get; }

    public UnauthorizedAccessException(Error error) : base(error.Code)
    {
        Error = error;
    }
}