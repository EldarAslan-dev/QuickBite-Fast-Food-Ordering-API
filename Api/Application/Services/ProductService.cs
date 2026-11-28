using QuickBite.Application.DTOs.Product;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Services;

public sealed class ProductService(
    IProductRepository products,
    IGenericRepository<Category> categories,
    IGenericRepository<Ingredient> ingredients,
    IGenericRepository<ProductIngredient> productIngredients) : IProductService
{
    public async Task<IReadOnlyList<ProductResponse>> GetAllAsync(Guid? categoryId, bool includeInactive, CancellationToken cancellationToken)
    {
        var menu = await products.GetMenuAsync(categoryId, includeInactive, cancellationToken);
        return menu.ConvertAll(product => ToResponse(product, includeInactive));
    }

    public async Task<ProductResponse> GetByIdAsync(Guid id, bool includeInactive, CancellationToken cancellationToken)
    {
        var product = await products.FindMenuProductAsync(id, includeInactive, cancellationToken)
            ?? throw new ApiException(StatusCodes.Status404NotFound, "Product not found.");
        return ToResponse(product, includeInactive);
    }

    public async Task<ProductResponse> CreateAsync(ProductRequest request, CancellationToken cancellationToken)
    {
        ValidateMoney(request.BasePrice);
        await EnsureCategoryExistsAsync(request.CategoryId, cancellationToken);

        var product = new Product();
        ApplyProductRequest(product, request);
        products.Add(product);
        await products.SaveChangesAsync(cancellationToken);
        return await GetByIdAsync(product.Id, includeInactive: true, cancellationToken);
    }

    public async Task<ProductResponse> UpdateAsync(Guid id, ProductRequest request, CancellationToken cancellationToken)
    {
        ValidateMoney(request.BasePrice);
        var product = await FindForUpdateAsync(id, cancellationToken);
        await EnsureCategoryExistsAsync(request.CategoryId, cancellationToken);

        ApplyProductRequest(product, request);
        product.UpdatedAt = DateTimeOffset.UtcNow;
        await products.SaveChangesAsync(cancellationToken);
        return await GetByIdAsync(id, includeInactive: true, cancellationToken);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var product = await FindForUpdateAsync(id, cancellationToken);
        product.IsActive = false;
        product.UpdatedAt = DateTimeOffset.UtcNow;
        await products.SaveChangesAsync(cancellationToken);
    }

    public async Task<ProductResponse> ReplaceIngredientsAsync(
        Guid id, IReadOnlyList<ProductIngredientRequest> requested, CancellationToken cancellationToken)
    {
        var requestedRules = ValidateIngredientRules(requested);
        var requestedIds = requestedRules.Keys.ToArray();

        // Tərkib bir transaction daxilində bütöv yenilənir.
        await using var transaction = await products.BeginSerializableTransactionAsync(cancellationToken);
        var product = await FindForUpdateAsync(id, cancellationToken);
        var existingRules = await productIngredients.ListAsync(rule => rule.ProductId == id, cancellationToken, tracking: true);
        if (await ingredients.CountAsync(ingredient => requestedIds.Contains(ingredient.Id), cancellationToken) != requestedIds.Length)
            throw new ApiException(StatusCodes.Status400BadRequest, "One or more ingredients do not exist.");

        foreach (var existing in existingRules)
        {
            if (requestedRules.Remove(existing.IngredientId, out var request))
                ApplyIngredientRule(existing, request);
            else
                productIngredients.Remove(existing);
        }

        foreach (var request in requestedRules.Values)
        {
            var rule = new ProductIngredient { ProductId = id, IngredientId = request.IngredientId };
            ApplyIngredientRule(rule, request);
            productIngredients.Add(rule);
        }

        product.UpdatedAt = DateTimeOffset.UtcNow;
        await productIngredients.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return await GetByIdAsync(id, includeInactive: true, cancellationToken);
    }

    private async Task<Product> FindForUpdateAsync(Guid id, CancellationToken cancellationToken)
        => await products.FindAsync(product => product.Id == id, cancellationToken, tracking: true)
            ?? throw new ApiException(StatusCodes.Status404NotFound, "Product not found.");

    private async Task EnsureCategoryExistsAsync(Guid categoryId, CancellationToken cancellationToken)
    {
        if (!await categories.ExistsAsync(category => category.Id == categoryId, cancellationToken))
            throw new ApiException(StatusCodes.Status400BadRequest, "Category does not exist.");
    }

    private static void ApplyProductRequest(Product product, ProductRequest request)
    {
        product.Name = request.Name.Trim();
        product.Description = request.Description?.Trim();
        product.BasePrice = request.BasePrice;
        product.CategoryId = request.CategoryId;
        product.IsActive = request.IsActive;
    }

    private static Dictionary<Guid, ProductIngredientRequest> ValidateIngredientRules(IReadOnlyList<ProductIngredientRequest> requested)
    {
        if (requested is null)
            throw new ApiException(StatusCodes.Status400BadRequest, "Ingredient list is required.");
        if (requested.Any(rule => rule is null))
            throw new ApiException(StatusCodes.Status400BadRequest, "Ingredient entries cannot be null.");
        if (requested.Any(rule => rule.IngredientId == Guid.Empty))
            throw new ApiException(StatusCodes.Status400BadRequest, "Ingredient IDs must be non-empty.");

        var byId = new Dictionary<Guid, ProductIngredientRequest>(requested.Count);
        foreach (var rule in requested)
        {
            if (!byId.TryAdd(rule.IngredientId, rule))
                throw new ApiException(StatusCodes.Status400BadRequest, "Duplicate ingredient IDs are not allowed.");
        }

        foreach (var rule in requested)
        {
            ValidateMoney(rule.RemovalPrice);
            ValidateMoney(rule.AdditionPrice);
            if (rule.IsRequired && (!rule.IsDefault || rule.CanRemove))
                throw new ApiException(StatusCodes.Status400BadRequest, "Required ingredients must be default and non-removable.");
        }

        return byId;
    }

    private static void ApplyIngredientRule(ProductIngredient rule, ProductIngredientRequest request)
    {
        rule.IsDefault = request.IsDefault;
        rule.IsRequired = request.IsRequired;
        rule.CanRemove = request.CanRemove;
        rule.CanAdd = request.CanAdd;
        rule.RemovalPrice = request.RemovalPrice;
        rule.AdditionPrice = request.AdditionPrice;
    }

    private static void ValidateMoney(decimal amount)
    {
        if (amount < 0m || decimal.Round(amount, 2) != amount)
            throw new ApiException(StatusCodes.Status400BadRequest, "Prices must be non-negative and use no more than two decimal places.");
    }

    private static ProductResponse ToResponse(Product product, bool includeInactive)
    {
        var rules = product.Ingredients
            .Where(rule => includeInactive || rule.Ingredient.IsActive)
            .OrderBy(rule => rule.Ingredient.Name)
            .Select(rule => new ProductIngredientResponse(rule.IngredientId, rule.Ingredient.Name,
                rule.IsDefault, rule.IsRequired, rule.CanRemove, rule.CanAdd, rule.RemovalPrice, rule.AdditionPrice))
            .ToList();

        return new ProductResponse(product.Id, product.Name, product.Description, product.BasePrice,
            product.IsActive, product.CategoryId, rules);
    }
}
