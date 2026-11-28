using System.ComponentModel.DataAnnotations;
using QuickBite.Infrastructure.Authentication;

namespace QuickBite.Application.DTOs.Auth;

public sealed record RegisterRequest(
    [Required, StringLength(150)] string FullName,
    [Required, EmailAddress, StringLength(254)] string Email,
    [Required, StringLength(72, MinimumLength = 8)] string Password) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Password is not null && !Password.IsBcryptCompatible())
            yield return new ValidationResult("Password must fit within 72 UTF-8 bytes and contain no NUL.", [nameof(Password)]);
    }
}

public sealed record LoginRequest(
    [Required, EmailAddress, StringLength(254)] string Email,
    [Required, StringLength(72)] string Password);

public sealed record AuthResponse(Guid UserId, string FullName, string Email, UserRole Role, string AccessToken);
