namespace QuickBite.Persistence.Repositories;

public sealed class OrderRepository(AppDbContext db) : GenericRepository<Order>(db), IOrderRepository
{
    public Task<Order?> GetDetailAsync(Guid id, Guid? ownerId, bool tracking, CancellationToken cancellationToken)
        => Query(tracking)
            .Include(order => order.Items)
            .ThenInclude(item => item.Ingredients)
            .SingleOrDefaultAsync(order => order.Id == id && (ownerId == null || order.UserId == ownerId),
                cancellationToken);

    public async Task<(List<Order> Items, long TotalCount)> GetPageAsync(
        Guid? ownerId, OrderStatus? status, OrderType? type, DateTimeOffset? from, DateTimeOffset? to,
        int offset, int limit, CancellationToken cancellationToken)
    {
        var query = OrdersInRange(from, to);
        if (ownerId is { } owner)
            query = query.Where(order => order.UserId == owner);
        if (status is { } orderStatus)
            query = query.Where(order => order.Status == orderStatus);
        if (type is { } orderType)
            query = query.Where(order => order.Type == orderType);

        var totalCount = await query.LongCountAsync(cancellationToken);
        var items = await query.OrderByDescending(order => order.CreatedAt)
            .ThenByDescending(order => order.Id)
            .Skip(offset)
            .Take(limit)
            .ToListAsync(cancellationToken);
        return (items, totalCount);
    }

    // Gəlir və orta məbləğ tamamlanmış sifarişlərdən hesablanır.
    public Task<SalesTotals?> GetSalesTotalsAsync(DateTimeOffset? from, DateTimeOffset? to, CancellationToken cancellationToken)
        => OrdersInRange(from, to)
            .GroupBy(_ => 1)
            .Select(group => new SalesTotals(
                group.LongCount(),
                group.LongCount(order => order.Status == OrderStatus.Completed),
                group.LongCount(order => order.Status == OrderStatus.Cancelled),
                group.Sum(order => order.Status == OrderStatus.Completed ? order.TotalAmount : 0m),
                group.Average(order => order.Status == OrderStatus.Completed ? (decimal?)order.TotalAmount : null)))
            .SingleOrDefaultAsync(cancellationToken);

    public Task<List<TopProductSales>> GetTopProductsAsync(
        DateTimeOffset? from, DateTimeOffset? to, int limit, CancellationToken cancellationToken)
        => OrdersInRange(from, to)
            .Where(order => order.Status == OrderStatus.Completed)
            .SelectMany(order => order.Items)
            .GroupBy(item => item.ProductId)
            .Select(group => new
            {
                ProductId = group.Key,
                Quantity = group.Sum(item => (long)item.Quantity),
                ProductName = group.OrderByDescending(item => item.Order.CreatedAt)
                    .ThenByDescending(item => item.Id)
                    .Select(item => item.ProductName)
                    .First()
            })
            .OrderByDescending(product => product.Quantity)
            .ThenBy(product => product.ProductId)
            .Take(limit)
            .Select(product => new TopProductSales(product.ProductId, product.ProductName, product.Quantity))
            .ToListAsync(cancellationToken);

    private IQueryable<Order> OrdersInRange(DateTimeOffset? from, DateTimeOffset? to)
    {
        var query = Query();
        if (from is { } lowerBound)
            query = query.Where(order => order.CreatedAt >= lowerBound);
        if (to is { } upperBound)
            query = query.Where(order => order.CreatedAt < upperBound);
        return query;
    }
}
