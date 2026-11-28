using Microsoft.Data.SqlClient;

namespace QuickBite.Infrastructure.Middleware;

public sealed class ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            context.Abort();
        }
        catch (Exception exception) when (!context.Response.HasStarted)
        {
            var (status, detail, code) = exception switch
            {
                ApiException error => (error.StatusCode, error.Message, null),
                BadHttpRequestException { StatusCode: >= 400 and < 500 } error
                    => (error.StatusCode, null, null),
                DbUpdateConcurrencyException => (409, "The resource changed. Reload it and retry.", "concurrency_conflict"),
                SqlException { Number: 1205 } or DbUpdateException { InnerException: SqlException { Number: 1205 } }
                    => (409, "A concurrent change interrupted the request. Retry the operation.", "concurrency_conflict"),
                DbUpdateException { InnerException: SqlException { Number: 2601 or 2627 } }
                    => (409, "A resource with the same key already exists.", "duplicate_resource"),
                _ => (500, null, null)
            };

            if (status == 500)
                logger.LogError(exception, "QuickBite request failed");

            if (context.RequestAborted.IsCancellationRequested)
                return;

            context.Response.Clear();
            context.Response.StatusCode = status;
            try
            {
                await ErrorResponses.WriteAsync(context, detail, code);
            }
            catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
            {
                context.Abort();
            }
        }
    }
}
