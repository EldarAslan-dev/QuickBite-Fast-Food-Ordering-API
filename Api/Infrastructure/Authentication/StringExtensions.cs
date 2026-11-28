using System.Text;

namespace QuickBite.Infrastructure.Authentication;

public static class StringExtensions
{
    public static string NormalizeEmail(this string email) => email.Trim().ToUpperInvariant();

    public static bool IsBcryptCompatible(this string password)
        => Encoding.UTF8.GetByteCount(password) <= 72 && !password.Contains('\0');
}
