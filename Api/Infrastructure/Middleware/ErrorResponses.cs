using Microsoft.AspNetCore.WebUtilities;

namespace QuickBite.Infrastructure.Middleware;

public static class ErrorResponses
{
    public static void Customize(ProblemDetailsContext context)
    {
        var problem = context.ProblemDetails;
        var status = problem.Status ?? context.HttpContext.Response.StatusCode;
        if (problem is ValidationProblemDetails validation)
        {
            problem.Extensions.TryAdd("code", "validation_failed");
            problem.Detail ??= validation.Errors.Values.SelectMany(messages => messages).FirstOrDefault()
                ?? "Check the request fields and try again.";
            return;
        }

        var (code, detail) = status switch
        {
            400 => ("invalid_request", "The request is invalid."),
            401 => ("authentication_required", "Sign in with valid credentials to continue."),
            403 => ("forbidden", "You do not have permission to perform this operation."),
            404 => ("not_found", "The requested resource or endpoint was not found."),
            405 => ("method_not_allowed", "This endpoint does not support the requested HTTP method."),
            409 => ("conflict", "The request conflicts with the current state of the resource."),
            413 => ("request_too_large", "The request body exceeds the allowed size."),
            415 => ("unsupported_media_type", "Use a supported request content type, such as application/json."),
            500 => ("internal_error", "An unexpected error occurred."),
            _ => ("request_failed", "The request could not be completed.")
        };
        problem.Extensions.TryAdd("code", code);
        problem.Detail ??= detail;
    }

    public static async Task WriteAsync(HttpContext context, string? detail = null, string? code = null)
    {
        var status = context.Response.StatusCode;
        var problem = new ProblemDetails
        {
            Status = status,
            Title = ReasonPhrases.GetReasonPhrase(status),
            Detail = detail
        };
        if (code is not null)
            problem.Extensions["code"] = code;

        var problemContext = new ProblemDetailsContext { HttpContext = context, ProblemDetails = problem };
        var writer = context.RequestServices.GetRequiredService<IProblemDetailsService>();
        if (await writer.TryWriteAsync(problemContext))
            return;

        Customize(problemContext);
        problem.Extensions.TryAdd("traceId", System.Diagnostics.Activity.Current?.Id ?? context.TraceIdentifier);
        await context.Response.WriteAsJsonAsync(problem, options: null, contentType: "application/problem+json",
            cancellationToken: context.RequestAborted);
    }
}
