namespace QuickBite.Persistence.Repositories.Interfaces;

public interface IUserRepository : IGenericRepository<User>
{
    Task<User?> FindByEmailAsync(string email, CancellationToken cancellationToken);
    Task<bool> TryCreateAsync(User user, CancellationToken cancellationToken);
}
