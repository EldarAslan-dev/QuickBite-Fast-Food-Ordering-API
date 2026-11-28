using System.ComponentModel.DataAnnotations;

namespace QuickBite.Application.DTOs.Ingredient;

public sealed record IngredientRequest(
    [Required, StringLength(120, MinimumLength = 1)] string Name,
    bool IsActive = true);

public sealed record IngredientResponse(Guid Id, string Name, bool IsActive);
