using Microsoft.EntityFrameworkCore.Storage;

namespace QuickBite.Persistence.Repositories.Interfaces;

public interface IProductRepository : IGenericRepository<Product>
{
    Task<IDbContextTransaction> BeginSerializableTransactionAsync(CancellationToken cancellationToken);
    Task<List<Product>> GetMenuAsync(Guid? categoryId, bool includeInactive, CancellationToken cancellationToken);
    Task<Product?> FindMenuProductAsync(Guid id, bool includeInactive, CancellationToken cancellationToken);
    Task<Dictionary<Guid, Product>> GetForOrderAsync(Guid[] ids, CancellationToken cancellationToken);
}
