using System.ComponentModel.DataAnnotations;

namespace QuickBite.Application.DTOs.Category;

public sealed record CategoryRequest(
    [Required, StringLength(100, MinimumLength = 1)] string Name,
    bool IsActive = true);

public sealed record CategoryResponse(Guid Id, string Name, bool IsActive);
