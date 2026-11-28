using System.ComponentModel.DataAnnotations;

namespace QuickBite.Application.DTOs.Report;

public sealed record SalesFilter(DateTimeOffset? From, DateTimeOffset? To) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (From >= To)
            yield return new ValidationResult("From must precede To.", [nameof(From), nameof(To)]);
    }
}

public sealed record TopProductResponse(Guid ProductId, string ProductName, long Quantity);

public sealed record SalesResponse(long TotalOrders, long CompletedOrders, long CancelledOrders,
    long ActiveOrders, decimal TotalRevenue, decimal AverageOrderAmount,
    IReadOnlyList<TopProductResponse> TopProducts);
