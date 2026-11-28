using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace QuickBite.Domain.Entities;

public sealed class ProductIngredient
{
    public Guid ProductId { get; set; }
    public Guid IngredientId { get; set; }
    public bool IsDefault { get; set; }
    public bool IsRequired { get; set; }
    public bool CanRemove { get; set; }
    public bool CanAdd { get; set; }
    public decimal RemovalPrice { get; set; }
    public decimal AdditionPrice { get; set; }
    public Product Product { get; set; } = null!;
    public Ingredient Ingredient { get; set; } = null!;
}

public sealed class ProductIngredientConfiguration : IEntityTypeConfiguration<ProductIngredient>
{
    public void Configure(EntityTypeBuilder<ProductIngredient> builder)
    {
        builder.HasKey(x => new { x.ProductId, x.IngredientId });
        builder.HasIndex(x => x.IngredientId);
        builder.Property(x => x.RemovalPrice).HasPrecision(18, 2);
        builder.Property(x => x.AdditionPrice).HasPrecision(18, 2);
        builder.HasOne(x => x.Product).WithMany(x => x.Ingredients).HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Ingredient).WithMany(x => x.Products).HasForeignKey(x => x.IngredientId).OnDelete(DeleteBehavior.Restrict);
    }
}
