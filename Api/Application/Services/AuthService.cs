using QuickBite.Application.DTOs.Auth;
using QuickBite.Application.Services.Interfaces;
using QuickBite.Infrastructure.Authentication;
using BCryptHasher = BCrypt.Net.BCrypt;

namespace QuickBite.Application.Services;

public sealed class AuthService(IUserRepository users, IJwtService jwt) : IAuthService
{
    private const string DummyHash = "$2b$11$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

    // Qeydiyyat həmişə Customer rolu yaradır.
    public async Task<AuthResponse?> TryRegisterAsync(RegisterRequest request, CancellationToken cancellationToken)
    {
        var email = request.Email.NormalizeEmail();
        if (await users.ExistsAsync(user => user.Email == email, cancellationToken))
            return null;

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            PasswordHash = BCryptHasher.HashPassword(request.Password, 11),
            Role = UserRole.Customer
        };

        return await users.TryCreateAsync(user, cancellationToken) ? CreateResponse(user) : null;
    }

    public async Task<AuthResponse?> TryLoginAsync(LoginRequest request, CancellationToken cancellationToken)
    {
        if (!request.Password.IsBcryptCompatible())
            return null;

        var user = await users.FindByEmailAsync(request.Email.NormalizeEmail(), cancellationToken);
        var validPassword = BCryptHasher.Verify(request.Password, user?.PasswordHash ?? DummyHash);
        return validPassword && user is not null ? CreateResponse(user) : null;
    }

    private AuthResponse CreateResponse(User user)
        => new(user.Id, user.FullName, user.Email, user.Role, jwt.CreateToken(user));
}
