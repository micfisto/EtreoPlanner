namespace Etreo.Domain.Errors;

public class DomainException : Exception
{
    public Error Error { get; }

    public DomainException(Error error) : base(error.Code)
    {
        Error = error;
    }
}