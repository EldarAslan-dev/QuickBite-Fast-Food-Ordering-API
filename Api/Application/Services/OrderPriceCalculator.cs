using QuickBite.Application.DTOs.Order;

namespace QuickBite.Application.Services;

public static class OrderPriceCalculator
{
    private const decimal MaxMoney = 9_999_999_999_999_999.99m;

    // Endirim və çatdırılma haqqı ilkin ara məbləğə əsaslanır.
    public static (decimal DiscountRate, decimal DiscountAmount, decimal DeliveryFee, decimal TotalAmount)
        Calculate(decimal subtotal, OrderType type)
    {
        if (!Enum.IsDefined(type))
            throw new ApiException(StatusCodes.Status400BadRequest, "Invalid order type.");

        EnsureMoney(subtotal);
        var rate = subtotal switch
        {
            >= 50m => 0.15m,
            >= 30m => 0.10m,
            _ => 0m
        };
        var discount = Round(subtotal * rate);
        var fee = type == OrderType.Delivery && subtotal < 50m ? 2.50m : 0m;
        var total = Round(subtotal - discount + fee);
        EnsureMoney(total);
        return (rate, discount, fee, total);
    }

    // Menyu qaydalarını yoxlayır və sifariş sətrinin qiymətini, adlarını və tərkibini saxlayır.
    public static OrderItem CreateItem(Product product, CreateOrderItemRequest request)
    {
        if (request.Quantity <= 0)
            throw new ApiException(StatusCodes.Status400BadRequest, "Quantity must be positive.");

        var rules = product.Ingredients.ToDictionary(rule => rule.IngredientId);
        if (rules.Values.Any(rule => rule.IsRequired && !rule.Ingredient.IsActive))
            throw new ApiException(StatusCodes.Status400BadRequest, "A required ingredient is inactive.");

        var item = new OrderItem
        {
            ProductId = product.Id,
            ProductName = product.Name,
            BasePrice = product.BasePrice,
            Quantity = request.Quantity
        };
        var selected = new HashSet<Guid>();
        var unitPrice = product.BasePrice;

        foreach (var id in request.AddIngredientIds ?? [])
        {
            if (!selected.Add(id) || !rules.TryGetValue(id, out var rule)
                || !rule.CanAdd || !rule.Ingredient.IsActive)
                throw new ApiException(StatusCodes.Status400BadRequest, "Invalid or repeated ingredient addition.");

            EnsureMoney(rule.AdditionPrice);
            item.Ingredients.Add(Snapshot(rule, IngredientAction.Add, rule.AdditionPrice));
            unitPrice += rule.AdditionPrice;
        }

        foreach (var id in request.RemoveIngredientIds ?? [])
        {
            if (!selected.Add(id) || !rules.TryGetValue(id, out var rule)
                || !rule.IsDefault || !rule.CanRemove || rule.IsRequired || !rule.Ingredient.IsActive)
                throw new ApiException(StatusCodes.Status400BadRequest, "Invalid or repeated ingredient removal.");

            EnsureMoney(rule.RemovalPrice);
            item.Ingredients.Add(Snapshot(rule, IngredientAction.Remove, rule.RemovalPrice));
            unitPrice -= rule.RemovalPrice;
        }

        foreach (var rule in rules.Values.Where(rule =>
                     (rule.IsDefault || rule.IsRequired) && rule.Ingredient.IsActive && !selected.Contains(rule.IngredientId)))
            item.Ingredients.Add(Snapshot(rule, IngredientAction.Default, 0m));

        EnsureMoney(unitPrice);
        item.UnitPrice = unitPrice;
        item.TotalPrice = unitPrice * item.Quantity;
        EnsureMoney(item.TotalPrice);
        return item;
    }

    private static OrderItemIngredient Snapshot(ProductIngredient rule, IngredientAction action, decimal difference)
        => new()
        {
            IngredientId = rule.IngredientId,
            IngredientName = rule.Ingredient.Name,
            Action = action,
            PriceDifference = difference
        };

    private static decimal Round(decimal amount) => Math.Round(amount, 2, MidpointRounding.AwayFromZero);

    private static void EnsureMoney(decimal amount)
    {
        if (amount is < 0m or > MaxMoney)
            throw new ApiException(StatusCodes.Status400BadRequest, "The calculated price is outside the supported range.");
    }
}
