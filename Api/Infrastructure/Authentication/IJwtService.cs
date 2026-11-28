namespace QuickBite.Infrastructure.Authentication;

public interface IJwtService
{
    string CreateToken(User user);
}
