using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace QuickBite.Application.DTOs.Product;

public sealed record ProductRequest(
    [Required, StringLength(160, MinimumLength = 1)] string Name,
    [StringLength(2000)] string? Description,
    [property: JsonRequired]
    [param: Range(typeof(decimal), "0.00", "9999999999999999.99", ParseLimitsInInvariantCulture = true)]
    decimal BasePrice,
    [Required] Guid CategoryId,
    bool IsActive = true);

public sealed record ProductIngredientRequest(
    [Required] Guid IngredientId,
    bool IsDefault = true,
    bool IsRequired = false,
    bool CanRemove = false,
    bool CanAdd = false,
    [Range(typeof(decimal), "0.00", "9999999999999999.99", ParseLimitsInInvariantCulture = true)] decimal RemovalPrice = 0m,
    [Range(typeof(decimal), "0.00", "9999999999999999.99", ParseLimitsInInvariantCulture = true)] decimal AdditionPrice = 0m);

public sealed record ProductResponse(
    Guid Id,
    string Name,
    string? Description,
    decimal BasePrice,
    bool IsActive,
    Guid CategoryId,
    IReadOnlyList<ProductIngredientResponse> Ingredients);

public sealed record ProductIngredientResponse(
    Guid IngredientId,
    string Name,
    bool IsDefault,
    bool IsRequired,
    bool CanRemove,
    bool CanAdd,
    decimal RemovalPrice,
    decimal AdditionPrice);
