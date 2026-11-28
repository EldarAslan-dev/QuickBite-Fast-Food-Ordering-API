using QuickBite.Application.DTOs.Order;

namespace QuickBite.Application.Services.Interfaces;

public interface IOrderService
{
    Task<OrderResponse> CreateAsync(Guid customerId, CreateOrderRequest request, CancellationToken cancellationToken);
    Task<OrderResponse> GetAsync(Guid id, Guid? ownerId, CancellationToken cancellationToken);
    Task<OrderPage> ListAsync(Guid? ownerId, OrderQuery query, CancellationToken cancellationToken);
    Task<OrderResponse> UpdateStatusAsync(Guid id, UpdateOrderStatusRequest request, CancellationToken cancellationToken);
    Task<OrderResponse> CancelAsync(Guid id, Guid? ownerId, CancelOrderRequest request, CancellationToken cancellationToken);
}
