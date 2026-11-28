using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace QuickBite.Infrastructure.Authentication;

public sealed class JwtService(IOptions<JwtOptions> options, TimeProvider time) : IJwtService
{
    public string CreateToken(User user)
    {
        var settings = options.Value;
        var now = time.GetUtcNow().UtcDateTime;
        var token = new JwtSecurityToken(
            settings.Issuer,
            settings.Audience,
            [new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()), new Claim("role", user.Role.ToString())],
            now,
            now.AddMinutes(settings.ExpirationMinutes),
            new SigningCredentials(settings.SigningKey(), SecurityAlgorithms.HmacSha256));

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
