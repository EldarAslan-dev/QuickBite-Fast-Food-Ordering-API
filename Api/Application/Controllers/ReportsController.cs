using QuickBite.Application.DTOs.Report;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Controllers;

[ApiController, Authorize(Roles = nameof(UserRole.Admin)), Route("api/reports")]
public sealed class ReportsController(IReportService service) : ControllerBase
{
    [HttpGet("sales")]
    public Task<SalesResponse> Sales([FromQuery] SalesFilter filter, CancellationToken cancellationToken)
        => service.SalesAsync(filter, cancellationToken);

    [HttpGet("top-products")]
    public Task<IReadOnlyList<TopProductResponse>> TopProducts([FromQuery] SalesFilter filter, CancellationToken cancellationToken)
        => service.TopProductsAsync(filter, cancellationToken);
}
