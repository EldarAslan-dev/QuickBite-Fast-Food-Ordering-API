using System.ComponentModel.DataAnnotations;
using QuickBite.Infrastructure.Authentication;
using BCryptHasher = BCrypt.Net.BCrypt;

namespace QuickBite.Persistence.Seed;

public sealed class DatabaseSeeder(IUserRepository users, IConfiguration configuration)
{
    public async Task SeedAsync(CancellationToken cancellationToken)
    {
        var email = configuration["Admin:Email"];
        var password = configuration["Admin:Password"];
        if (email is null && password is null)
            return;

        var name = configuration["Admin:FullName"] ?? "QuickBite Admin";
        if (string.IsNullOrWhiteSpace(name) || name.Length > 150 ||
            string.IsNullOrWhiteSpace(email) || email.Length > 254 || !new EmailAddressAttribute().IsValid(email) ||
            string.IsNullOrWhiteSpace(password) || password.Length < 8 ||
            !password.IsBcryptCompatible())
            throw new InvalidOperationException("Admin configuration requires a valid email, name and password.");

        // Mövcud Customer hesabının rolu seed zamanı dəyişdirilmir.
        var normalized = email.NormalizeEmail();
        var existing = await users.FindByEmailAsync(normalized, cancellationToken);
        if (existing is not null)
        {
            if (existing.Role != UserRole.Admin)
                throw new InvalidOperationException("The configured admin email belongs to a customer.");
            return;
        }

        users.Add(new User
        {
            FullName = name.Trim(),
            Email = normalized,
            PasswordHash = BCryptHasher.HashPassword(password, 11),
            Role = UserRole.Admin
        });
        await users.SaveChangesAsync(cancellationToken);
    }
}
