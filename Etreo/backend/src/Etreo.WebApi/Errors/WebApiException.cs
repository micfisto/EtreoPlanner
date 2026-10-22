using Etreo.Domain.Errors;

namespace Etreo.WebApi.Errors;

public class WebApiException : Exception
{
    public Error Error { get; }

    public WebApiException(Error error) : base(error.Code)
    {
        Error = error;
    }
}