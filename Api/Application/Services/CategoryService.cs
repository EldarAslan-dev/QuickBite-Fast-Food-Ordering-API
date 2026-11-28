using QuickBite.Application.DTOs.Category;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Services;

public sealed class CategoryService(IGenericRepository<Category> categories) : ICategoryService
{
    public async Task<IReadOnlyList<CategoryResponse>> GetAllAsync(bool includeInactive, CancellationToken cancellationToken)
    {
        var items = await categories.ListAsync(category => includeInactive || category.IsActive,
            category => category.Name, cancellationToken);
        return items.ConvertAll(ToResponse);
    }

    public async Task<CategoryResponse> GetByIdAsync(Guid id, bool includeInactive, CancellationToken cancellationToken)
    {
        var category = await categories.FindAsync(item => item.Id == id && (includeInactive || item.IsActive), cancellationToken)
            ?? throw new ApiException(StatusCodes.Status404NotFound, "Category not found.");
        return ToResponse(category);
    }

    public async Task<CategoryResponse> CreateAsync(CategoryRequest request, CancellationToken cancellationToken)
    {
        var category = new Category { Name = request.Name.Trim(), IsActive = request.IsActive };
        categories.Add(category);
        await categories.SaveChangesAsync(cancellationToken);
        return ToResponse(category);
    }

    public async Task<CategoryResponse> UpdateAsync(Guid id, CategoryRequest request, CancellationToken cancellationToken)
    {
        var category = await FindForUpdateAsync(id, cancellationToken);
        category.Name = request.Name.Trim();
        category.IsActive = request.IsActive;
        category.UpdatedAt = DateTimeOffset.UtcNow;
        await categories.SaveChangesAsync(cancellationToken);
        return ToResponse(category);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var category = await FindForUpdateAsync(id, cancellationToken);
        category.IsActive = false;
        category.UpdatedAt = DateTimeOffset.UtcNow;
        await categories.SaveChangesAsync(cancellationToken);
    }

    private async Task<Category> FindForUpdateAsync(Guid id, CancellationToken cancellationToken)
        => await categories.FindAsync(category => category.Id == id, cancellationToken, tracking: true)
            ?? throw new ApiException(StatusCodes.Status404NotFound, "Category not found.");

    private static CategoryResponse ToResponse(Category category) => new(category.Id, category.Name, category.IsActive);
}
