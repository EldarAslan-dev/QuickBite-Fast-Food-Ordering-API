namespace QuickBite.Persistence.Repositories;

public sealed class ProductRepository(AppDbContext db) : GenericRepository<Product>(db), IProductRepository
{
    public Task<List<Product>> GetMenuAsync(Guid? categoryId, bool includeInactive, CancellationToken cancellationToken)
    {
        var query = MenuProducts(includeInactive);
        if (categoryId is { } category)
            query = query.Where(product => product.CategoryId == category);

        return query.OrderBy(product => product.Name).ToListAsync(cancellationToken);
    }

    public Task<Product?> FindMenuProductAsync(Guid id, bool includeInactive, CancellationToken cancellationToken)
        => MenuProducts(includeInactive).FirstOrDefaultAsync(product => product.Id == id, cancellationToken);

    public Task<Dictionary<Guid, Product>> GetForOrderAsync(Guid[] ids, CancellationToken cancellationToken)
        => MenuProducts(includeInactive: false)
            .Where(product => ids.Contains(product.Id))
            .ToDictionaryAsync(product => product.Id, cancellationToken);

    private IQueryable<Product> MenuProducts(bool includeInactive)
        => Query()
            .Where(product => includeInactive || (product.IsActive && product.Category.IsActive))
            .Include(product => product.Ingredients)
            .ThenInclude(rule => rule.Ingredient);
}
