using QuickBite.Application.DTOs.Product;

namespace QuickBite.Application.Services.Interfaces;

public interface IProductService
{
    Task<IReadOnlyList<ProductResponse>> GetAllAsync(Guid? categoryId, bool includeInactive, CancellationToken cancellationToken);
    Task<ProductResponse> GetByIdAsync(Guid id, bool includeInactive, CancellationToken cancellationToken);
    Task<ProductResponse> CreateAsync(ProductRequest request, CancellationToken cancellationToken);
    Task<ProductResponse> UpdateAsync(Guid id, ProductRequest request, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
    Task<ProductResponse> ReplaceIngredientsAsync(Guid id, IReadOnlyList<ProductIngredientRequest> ingredients, CancellationToken cancellationToken);
}
