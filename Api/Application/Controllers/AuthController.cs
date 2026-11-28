using Microsoft.AspNetCore.Mvc.Infrastructure;
using QuickBite.Application.DTOs.Auth;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Controllers;

[ApiController, AllowAnonymous, Route("api/auth")]
public sealed class AuthController(IAuthService service, ProblemDetailsFactory problems) : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request, CancellationToken cancellationToken)
    {
        var registration = await service.TryRegisterAsync(request, cancellationToken);
        if (registration is null)
            return Failure(StatusCodes.Status409Conflict, "Email is already registered.", "email_already_registered");

        return StatusCode(StatusCodes.Status201Created, registration);
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        var login = await service.TryLoginAsync(request, cancellationToken);
        if (login is null)
            return Failure(StatusCodes.Status401Unauthorized, "Invalid email or password.", "invalid_credentials");

        return Ok(login);
    }

    private ObjectResult Failure(int status, string detail, string code)
    {
        var problem = problems.CreateProblemDetails(HttpContext, status, detail: detail);
        problem.Extensions["code"] = code;
        return new ObjectResult(problem)
        {
            StatusCode = status,
            ContentTypes = { "application/problem+json" }
        };
    }
}
