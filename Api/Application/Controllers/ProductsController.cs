using QuickBite.Application.DTOs.Product;
using QuickBite.Application.Services.Interfaces;

namespace QuickBite.Application.Controllers;

[ApiController]
[Route("api/products")]
public sealed class ProductsController(IProductService service) : ControllerBase
{
    [HttpGet, AllowAnonymous]
    public Task<IReadOnlyList<ProductResponse>> GetAll([FromQuery] Guid? categoryId, CancellationToken cancellationToken) => service.GetAllAsync(categoryId, IsAdmin, cancellationToken);

    [HttpGet("{id:guid}"), AllowAnonymous]
    public Task<ProductResponse> GetById(Guid id, CancellationToken cancellationToken) => service.GetByIdAsync(id, IsAdmin, cancellationToken);

    [HttpPost, Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<ProductResponse>> Create(ProductRequest request, CancellationToken cancellationToken)
    {
        var created = await service.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}"), Authorize(Roles = nameof(UserRole.Admin))]
    public Task<ProductResponse> Update(Guid id, ProductRequest request, CancellationToken cancellationToken) => service.UpdateAsync(id, request, cancellationToken);

    [HttpDelete("{id:guid}"), Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken) { await service.DeleteAsync(id, cancellationToken); return NoContent(); }

    [HttpPut("{id:guid}/ingredients"), Authorize(Roles = nameof(UserRole.Admin))]
    public Task<ProductResponse> ReplaceIngredients(Guid id, [FromBody, System.ComponentModel.DataAnnotations.Required] IReadOnlyList<ProductIngredientRequest> ingredients, CancellationToken cancellationToken) => service.ReplaceIngredientsAsync(id, ingredients, cancellationToken);

    private bool IsAdmin => User.IsInRole("Admin");
}
