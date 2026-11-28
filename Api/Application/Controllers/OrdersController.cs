using System.Security.Claims;
using QuickBite.Application.DTOs.Order;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize(Roles = nameof(UserRole.Admin) + "," + nameof(UserRole.Customer))]
public sealed class OrdersController(IOrderService orders) : ControllerBase
{
    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Customer))]
    public async Task<ActionResult<OrderResponse>> Create(
        CreateOrderRequest request, CancellationToken cancellationToken)
    {
        var order = await orders.CreateAsync(CustomerId(), request, cancellationToken);
        return CreatedAtAction(nameof(Get), new { id = order.Id }, order);
    }

    [HttpGet("my")]
    [Authorize(Roles = nameof(UserRole.Customer))]
    public Task<OrderPage> My([FromQuery] OrderQuery query, CancellationToken cancellationToken)
        => orders.ListAsync(CustomerId(), query, cancellationToken);

    [HttpGet("{id:guid}")]
    public Task<OrderResponse> Get(Guid id, CancellationToken cancellationToken)
        => orders.GetAsync(id, OwnerScope(), cancellationToken);

    [HttpGet]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public Task<OrderPage> List([FromQuery] OrderQuery query, CancellationToken cancellationToken)
        => orders.ListAsync(null, query, cancellationToken);

    [HttpPatch("{id:guid}/status")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public Task<OrderResponse> UpdateStatus(Guid id, UpdateOrderStatusRequest request, CancellationToken cancellationToken)
        => orders.UpdateStatusAsync(id, request, cancellationToken);

    [HttpPatch("{id:guid}/cancel")]
    public Task<OrderResponse> Cancel(Guid id, CancelOrderRequest request, CancellationToken cancellationToken)
        => orders.CancelAsync(id, OwnerScope(), request, cancellationToken);

    private Guid? OwnerScope() => User.IsInRole(nameof(UserRole.Admin)) ? null : CustomerId();

    private Guid CustomerId()
        => Guid.TryParse(User.FindFirstValue("sub"), out var id) && id != Guid.Empty
            ? id
            : throw new ApiException(401, "Invalid customer identity.");
}
