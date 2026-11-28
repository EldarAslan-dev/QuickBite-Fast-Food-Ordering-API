using QuickBite.Application.DTOs.Auth;

namespace QuickBite.Application.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponse?> TryRegisterAsync(RegisterRequest request, CancellationToken cancellationToken);
    Task<AuthResponse?> TryLoginAsync(LoginRequest request, CancellationToken cancellationToken);
}
