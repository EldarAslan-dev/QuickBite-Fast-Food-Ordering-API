using Microsoft.EntityFrameworkCore.Storage;

namespace QuickBite.Persistence.Repositories.Interfaces;

public interface IOrderRepository : IGenericRepository<Order>
{
    Task<IDbContextTransaction> BeginSerializableTransactionAsync(CancellationToken cancellationToken);
    Task<Order?> GetDetailAsync(Guid id, Guid? ownerId, bool tracking, CancellationToken cancellationToken);
    Task<(List<Order> Items, long TotalCount)> GetPageAsync(
        Guid? ownerId, OrderStatus? status, OrderType? type, DateTimeOffset? from, DateTimeOffset? to,
        int offset, int limit, CancellationToken cancellationToken);
    Task<SalesTotals?> GetSalesTotalsAsync(DateTimeOffset? from, DateTimeOffset? to, CancellationToken cancellationToken);
    Task<List<TopProductSales>> GetTopProductsAsync(DateTimeOffset? from, DateTimeOffset? to, int limit, CancellationToken cancellationToken);
}

public sealed record SalesTotals(
    long TotalOrders, long CompletedOrders, long CancelledOrders, decimal TotalRevenue, decimal? AverageOrderAmount);

public sealed record TopProductSales(Guid ProductId, string ProductName, long Quantity);
