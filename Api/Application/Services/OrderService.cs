using QuickBite.Application.DTOs.Order;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Services;

public sealed class OrderService(IProductRepository products, IOrderRepository orders) : IOrderService
{
    public async Task<OrderResponse> CreateAsync(
        Guid customerId, CreateOrderRequest request, CancellationToken cancellationToken)
    {
        if (!Enum.IsDefined(request.Type) || request.Items is not { Count: > 0 }
            || request.Items.Any(item => item is null || item.ProductId == Guid.Empty || item.Quantity <= 0))
            throw new ApiException(StatusCodes.Status400BadRequest, "An order needs a valid type and at least one valid item.");

        var address = request.Type == OrderType.Delivery ? request.DeliveryAddress?.Trim() : null;
        if (request.Type == OrderType.Delivery && (string.IsNullOrEmpty(address) || address.Length > 500))
            throw new ApiException(StatusCodes.Status400BadRequest, "A delivery address of up to 500 characters is required.");

        // Menyunun oxunması və sifarişin yazılması eyni transaction daxilində aparılır.
        await using var transaction = await orders.BeginSerializableTransactionAsync(cancellationToken);
        var productIds = request.Items.Select(item => item.ProductId).Distinct().ToArray();
        var productsById = await products.GetForOrderAsync(productIds, cancellationToken);
        var items = new List<OrderItem>(request.Items.Count);

        foreach (var item in request.Items)
        {
            if (!productsById.TryGetValue(item.ProductId, out var product))
                throw new ApiException(StatusCodes.Status400BadRequest, "A requested product is unavailable.");

            items.Add(OrderPriceCalculator.CreateItem(product, item));
        }

        var subtotal = items.Sum(item => item.TotalPrice);
        var pricing = OrderPriceCalculator.Calculate(subtotal, request.Type);
        var order = new Order
        {
            UserId = customerId,
            Type = request.Type,
            Status = OrderStatus.Pending,
            DeliveryAddress = address,
            Subtotal = subtotal,
            DiscountRate = pricing.DiscountRate,
            DiscountAmount = pricing.DiscountAmount,
            DeliveryFee = pricing.DeliveryFee,
            TotalAmount = pricing.TotalAmount,
            Items = items
        };

        orders.Add(order);
        await orders.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return ToResponse(order);
    }

    public async Task<OrderResponse> GetAsync(Guid id, Guid? ownerId, CancellationToken cancellationToken)
        => ToResponse(await LoadAsync(id, ownerId, tracking: false, cancellationToken));

    public async Task<OrderPage> ListAsync(Guid? ownerId, OrderQuery query, CancellationToken cancellationToken)
    {
        if ((query.Status is { } status && !Enum.IsDefined(status))
            || (query.Type is { } type && !Enum.IsDefined(type))
            || (query.From is { } from && query.To is { } to && from >= to)
            || query.Page < 1 || query.PageSize is < 1 or > 100)
            throw new ApiException(StatusCodes.Status400BadRequest, "Invalid order filters or pagination.");

        var offset = ((long)query.Page - 1) * query.PageSize;
        if (offset > int.MaxValue)
            throw new ApiException(StatusCodes.Status400BadRequest, "The requested page is outside the supported range.");

        var (items, count) = await orders.GetPageAsync(ownerId, query.Status, query.Type,
            query.From?.ToUniversalTime(), query.To?.ToUniversalTime(), (int)offset, query.PageSize, cancellationToken);
        return new OrderPage(items.Select(order => new OrderSummary(order.Id, order.UserId, order.Type,
            order.Status, order.CreatedAt, order.TotalAmount, order.RowVersion)).ToArray(),
            query.Page, query.PageSize, count);
    }

    public Task<OrderResponse> UpdateStatusAsync(
        Guid id, UpdateOrderStatusRequest request, CancellationToken cancellationToken)
    {
        if (!Enum.IsDefined(request.Status) || request.Status == OrderStatus.Cancelled)
            throw new ApiException(StatusCodes.Status400BadRequest, "Invalid status for this operation.");

        return ChangeStatusAsync(id, null, request.Status, request.RowVersion, cancellationToken);
    }

    public Task<OrderResponse> CancelAsync(
        Guid id, Guid? ownerId, CancelOrderRequest request, CancellationToken cancellationToken)
        => ChangeStatusAsync(id, ownerId, OrderStatus.Cancelled, request.RowVersion, cancellationToken);

    // Ləğv icazəsi roldan və mövcud statusdan asılıdır.
    public static bool CanTransition(OrderStatus current, OrderStatus next, bool isAdmin)
        => (current, next) switch
        {
            (OrderStatus.Pending, OrderStatus.Cancelled) => true,
            (OrderStatus.Confirmed, OrderStatus.Cancelled) => isAdmin,
            (OrderStatus.Pending, OrderStatus.Confirmed) or
            (OrderStatus.Confirmed, OrderStatus.Preparing) or
            (OrderStatus.Preparing, OrderStatus.Ready) or
            (OrderStatus.Ready, OrderStatus.Completed) => isAdmin,
            _ => false
        };

    private async Task<OrderResponse> ChangeStatusAsync(
        Guid id, Guid? ownerId, OrderStatus next, byte[] rowVersion, CancellationToken cancellationToken)
    {
        if (rowVersion is not { Length: 8 })
            throw new ApiException(StatusCodes.Status400BadRequest, "An eight-byte row version is required.");

        var order = await LoadAsync(id, ownerId, tracking: true, cancellationToken);
        if (!rowVersion.AsSpan().SequenceEqual(order.RowVersion))
            throw new ApiException(StatusCodes.Status409Conflict, "The order has changed. Reload it before retrying.");

        if (!CanTransition(order.Status, next, isAdmin: ownerId is null))
            throw new ApiException(StatusCodes.Status409Conflict, "The requested status transition is not allowed.");

        // EF paralel yazıları izlənən ilkin RowVersion ilə yoxlayır.
        order.Status = next;
        order.UpdatedAt = DateTimeOffset.UtcNow;
        await orders.SaveChangesAsync(cancellationToken);
        return ToResponse(order);
    }

    private async Task<Order> LoadAsync(Guid id, Guid? ownerId, bool tracking, CancellationToken cancellationToken)
        => await orders.GetDetailAsync(id, ownerId, tracking, cancellationToken)
            ?? throw new ApiException(StatusCodes.Status404NotFound, "Order not found.");

    private static OrderResponse ToResponse(Order order)
        => new(order.Id, order.UserId, order.Type, order.Status, order.CreatedAt, order.UpdatedAt,
            order.DeliveryAddress, order.Subtotal, order.DiscountRate, order.DiscountAmount, order.DeliveryFee,
            order.TotalAmount, order.RowVersion, order.Items.Select(ToItemResponse).ToArray());

    private static OrderItemResponse ToItemResponse(OrderItem item)
        => new(item.Id, item.ProductId, item.ProductName, item.BasePrice, item.UnitPrice, item.Quantity,
            item.TotalPrice, item.Ingredients.Select(ToIngredientResponse).ToArray());

    private static OrderIngredientResponse ToIngredientResponse(OrderItemIngredient ingredient)
        => new(ingredient.IngredientId, ingredient.IngredientName, ingredient.Action, ingredient.PriceDifference);
}
