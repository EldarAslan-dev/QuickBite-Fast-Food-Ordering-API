using QuickBite.Application.DTOs.Ingredient;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Services;

public sealed class IngredientService(IGenericRepository<Ingredient> ingredients) : IIngredientService
{
    public async Task<IReadOnlyList<IngredientResponse>> GetAllAsync(bool includeInactive, CancellationToken cancellationToken)
    {
        var items = await ingredients.ListAsync(ingredient => includeInactive || ingredient.IsActive,
            ingredient => ingredient.Name, cancellationToken);
        return items.ConvertAll(ToResponse);
    }

    public async Task<IngredientResponse> GetByIdAsync(Guid id, bool includeInactive, CancellationToken cancellationToken)
    {
        var ingredient = await ingredients.FindAsync(item => item.Id == id && (includeInactive || item.IsActive), cancellationToken)
            ?? throw new ApiException(StatusCodes.Status404NotFound, "Ingredient not found.");
        return ToResponse(ingredient);
    }

    public async Task<IngredientResponse> CreateAsync(IngredientRequest request, CancellationToken cancellationToken)
    {
        var ingredient = new Ingredient { Name = request.Name.Trim(), IsActive = request.IsActive };
        ingredients.Add(ingredient);
        await ingredients.SaveChangesAsync(cancellationToken);
        return ToResponse(ingredient);
    }

    public async Task<IngredientResponse> UpdateAsync(Guid id, IngredientRequest request, CancellationToken cancellationToken)
    {
        var ingredient = await FindForUpdateAsync(id, cancellationToken);
        ingredient.Name = request.Name.Trim();
        ingredient.IsActive = request.IsActive;
        ingredient.UpdatedAt = DateTimeOffset.UtcNow;
        await ingredients.SaveChangesAsync(cancellationToken);
        return ToResponse(ingredient);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var ingredient = await FindForUpdateAsync(id, cancellationToken);
        ingredient.IsActive = false;
        ingredient.UpdatedAt = DateTimeOffset.UtcNow;
        await ingredients.SaveChangesAsync(cancellationToken);
    }

    private async Task<Ingredient> FindForUpdateAsync(Guid id, CancellationToken cancellationToken)
        => await ingredients.FindAsync(ingredient => ingredient.Id == id, cancellationToken, tracking: true)
            ?? throw new ApiException(StatusCodes.Status404NotFound, "Ingredient not found.");

    private static IngredientResponse ToResponse(Ingredient ingredient) => new(ingredient.Id, ingredient.Name, ingredient.IsActive);
}
