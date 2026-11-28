using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace QuickBite.Application.DTOs.Order;

public sealed record CreateOrderRequest(
    [property: JsonRequired] OrderType Type,
    [Required] IReadOnlyList<CreateOrderItemRequest> Items,
    [StringLength(500)] string? DeliveryAddress = null);

public sealed record CreateOrderItemRequest(
    Guid ProductId,
    [Range(1, int.MaxValue)] int Quantity,
    IReadOnlyList<Guid>? AddIngredientIds = null,
    IReadOnlyList<Guid>? RemoveIngredientIds = null);

public sealed record UpdateOrderStatusRequest(
    [property: JsonRequired] OrderStatus Status,
    [Required, Length(8, 8)] byte[] RowVersion);

public sealed record CancelOrderRequest([Required, Length(8, 8)] byte[] RowVersion);

public sealed record OrderQuery
{
    public OrderStatus? Status { get; init; }
    public OrderType? Type { get; init; }
    public DateTimeOffset? From { get; init; }
    public DateTimeOffset? To { get; init; }
    [Range(1, int.MaxValue)] public int Page { get; init; } = 1;
    [Range(1, 100)] public int PageSize { get; init; } = 20;
}

public sealed record OrderPage(
    IReadOnlyList<OrderSummary> Items, int Page, int PageSize, long TotalCount);

public sealed record OrderSummary(
    Guid Id, Guid UserId, OrderType Type, OrderStatus Status, DateTimeOffset CreatedAt,
    decimal TotalAmount, byte[] RowVersion);

public sealed record OrderResponse(
    Guid Id, Guid UserId, OrderType Type, OrderStatus Status, DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt, string? DeliveryAddress, decimal Subtotal, decimal DiscountRate,
    decimal DiscountAmount, decimal DeliveryFee, decimal TotalAmount, byte[] RowVersion,
    IReadOnlyList<OrderItemResponse> Items);

public sealed record OrderItemResponse(
    Guid Id, Guid ProductId, string ProductName, decimal BasePrice, decimal UnitPrice, int Quantity,
    decimal TotalPrice, IReadOnlyList<OrderIngredientResponse> Ingredients);

public sealed record OrderIngredientResponse(
    Guid IngredientId, string IngredientName, IngredientAction Action, decimal PriceDifference);
