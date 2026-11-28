using QuickBite.Application.DTOs.Ingredient;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Controllers;

[ApiController]
[Route("api/ingredients")]
public sealed class IngredientsController(IIngredientService service) : ControllerBase
{
    [HttpGet, AllowAnonymous]
    public Task<IReadOnlyList<IngredientResponse>> GetAll(CancellationToken cancellationToken) => service.GetAllAsync(IsAdmin, cancellationToken);

    [HttpGet("{id:guid}"), AllowAnonymous]
    public Task<IngredientResponse> GetById(Guid id, CancellationToken cancellationToken) => service.GetByIdAsync(id, IsAdmin, cancellationToken);

    [HttpPost, Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<IngredientResponse>> Create(IngredientRequest request, CancellationToken cancellationToken)
    {
        var created = await service.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}"), Authorize(Roles = nameof(UserRole.Admin))]
    public Task<IngredientResponse> Update(Guid id, IngredientRequest request, CancellationToken cancellationToken) => service.UpdateAsync(id, request, cancellationToken);

    [HttpDelete("{id:guid}"), Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken) { await service.DeleteAsync(id, cancellationToken); return NoContent(); }

    private bool IsAdmin => User.IsInRole("Admin");
}
