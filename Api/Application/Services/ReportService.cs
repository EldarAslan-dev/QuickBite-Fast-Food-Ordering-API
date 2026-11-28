using QuickBite.Application.DTOs.Report;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Services;

public sealed class ReportService(IOrderRepository orders) : IReportService
{
    private const int TopProductLimit = 5;

    public async Task<SalesResponse> SalesAsync(SalesFilter filter, CancellationToken cancellationToken)
    {
        // Hesabatın göstəriciləri və məhsul sıralaması eyni məlumat kəsiyindən oxunur.
        await using var transaction = await orders.BeginSerializableTransactionAsync(cancellationToken);
        var totals = await orders.GetSalesTotalsAsync(filter.From, filter.To, cancellationToken);
        var products = totals is null ? [] : await TopProductsAsync(filter, cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        if (totals is null)
            return new SalesResponse(0, 0, 0, 0, 0, 0, products);

        var activeOrders = totals.TotalOrders - totals.CompletedOrders - totals.CancelledOrders;
        return new SalesResponse(totals.TotalOrders, totals.CompletedOrders, totals.CancelledOrders,
            activeOrders, totals.TotalRevenue, totals.AverageOrderAmount ?? 0m, products);
    }

    public async Task<IReadOnlyList<TopProductResponse>> TopProductsAsync(SalesFilter filter, CancellationToken cancellationToken)
    {
        var products = await orders.GetTopProductsAsync(filter.From, filter.To, TopProductLimit, cancellationToken);
        return products.ConvertAll(product => new TopProductResponse(product.ProductId, product.ProductName, product.Quantity));
    }
}
