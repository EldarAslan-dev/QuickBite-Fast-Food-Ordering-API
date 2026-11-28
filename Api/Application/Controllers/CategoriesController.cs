using QuickBite.Application.DTOs.Category;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Controllers;

[ApiController]
[Route("api/categories")]
public sealed class CategoriesController(ICategoryService service) : ControllerBase
{
    [HttpGet, AllowAnonymous]
    public Task<IReadOnlyList<CategoryResponse>> GetAll(CancellationToken cancellationToken) => service.GetAllAsync(IsAdmin, cancellationToken);

    [HttpGet("{id:guid}"), AllowAnonymous]
    public Task<CategoryResponse> GetById(Guid id, CancellationToken cancellationToken) => service.GetByIdAsync(id, IsAdmin, cancellationToken);

    [HttpPost, Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<CategoryResponse>> Create(CategoryRequest request, CancellationToken cancellationToken)
    {
        var created = await service.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}"), Authorize(Roles = nameof(UserRole.Admin))]
    public Task<CategoryResponse> Update(Guid id, CategoryRequest request, CancellationToken cancellationToken) => service.UpdateAsync(id, request, cancellationToken);

    [HttpDelete("{id:guid}"), Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken) { await service.DeleteAsync(id, cancellationToken); return NoContent(); }

    private bool IsAdmin => User.IsInRole("Admin");
}
