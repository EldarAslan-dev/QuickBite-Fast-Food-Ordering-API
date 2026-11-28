using QuickBite.Application.DTOs.Report;

namespace QuickBite.Application.Services.Interfaces;

public interface IReportService
{
    Task<SalesResponse> SalesAsync(SalesFilter filter, CancellationToken cancellationToken);
    Task<IReadOnlyList<TopProductResponse>> TopProductsAsync(SalesFilter filter, CancellationToken cancellationToken);
}
