using System.Data;
using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore.Storage;

namespace QuickBite.Persistence.Repositories;

public class GenericRepository<TEntity>(AppDbContext db) : IGenericRepository<TEntity> where TEntity : class
{
    public Task<IDbContextTransaction> BeginSerializableTransactionAsync(CancellationToken cancellationToken)
        => db.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken);

    public Task<TEntity?> FindAsync(Expression<Func<TEntity, bool>> predicate, CancellationToken cancellationToken, bool tracking = false)
        => Query(tracking).FirstOrDefaultAsync(predicate, cancellationToken);

    public Task<List<TEntity>> ListAsync(Expression<Func<TEntity, bool>> predicate, CancellationToken cancellationToken, bool tracking = false)
        => Query(tracking).Where(predicate).ToListAsync(cancellationToken);

    public Task<List<TEntity>> ListAsync<TOrder>(
        Expression<Func<TEntity, bool>> predicate,
        Expression<Func<TEntity, TOrder>> orderBy,
        CancellationToken cancellationToken)
        => Query().Where(predicate).OrderBy(orderBy).ToListAsync(cancellationToken);

    public Task<bool> ExistsAsync(Expression<Func<TEntity, bool>> predicate, CancellationToken cancellationToken)
        => Query().AnyAsync(predicate, cancellationToken);

    public Task<int> CountAsync(Expression<Func<TEntity, bool>> predicate, CancellationToken cancellationToken)
        => Query().CountAsync(predicate, cancellationToken);

    public void Add(TEntity entity) => db.Set<TEntity>().Add(entity);

    public void Remove(TEntity entity) => db.Set<TEntity>().Remove(entity);

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken) => db.SaveChangesAsync(cancellationToken);

    protected IQueryable<TEntity> Query(bool tracking = false)
        => tracking ? db.Set<TEntity>().AsTracking() : db.Set<TEntity>().AsNoTracking();
}
