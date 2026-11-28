using QuickBite.Application.DTOs.Ingredient;

namespace QuickBite.Application.Services.Interfaces;

public interface IIngredientService
{
    Task<IReadOnlyList<IngredientResponse>> GetAllAsync(bool includeInactive, CancellationToken cancellationToken);
    Task<IngredientResponse> GetByIdAsync(Guid id, bool includeInactive, CancellationToken cancellationToken);
    Task<IngredientResponse> CreateAsync(IngredientRequest request, CancellationToken cancellationToken);
    Task<IngredientResponse> UpdateAsync(Guid id, IngredientRequest request, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
