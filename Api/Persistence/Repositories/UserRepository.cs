using Microsoft.Data.SqlClient;

namespace QuickBite.Persistence.Repositories;

public sealed class UserRepository(AppDbContext db) : GenericRepository<User>(db), IUserRepository
{
    public Task<User?> FindByEmailAsync(string email, CancellationToken cancellationToken)
        => Query().SingleOrDefaultAsync(user => user.Email == email, cancellationToken);

    public async Task<bool> TryCreateAsync(User user, CancellationToken cancellationToken)
    {
        Add(user);
        try
        {
            await SaveChangesAsync(cancellationToken);
            return true;
        }
        catch (DbUpdateException exception) when (exception.InnerException is SqlException { Number: 2601 or 2627 })
        {
            return false;
        }
    }
}
