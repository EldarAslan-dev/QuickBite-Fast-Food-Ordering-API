using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using QuickBite.Domain.Common;
using QuickBite.Domain.Enums;

namespace QuickBite.Domain.Entities;

public sealed class OrderItemIngredient : BaseEntity
{
    public Guid OrderItemId { get; set; }
    public Guid IngredientId { get; set; }
    public string IngredientName { get; set; } = string.Empty;
    public IngredientAction Action { get; set; }
    public decimal PriceDifference { get; set; }
    public OrderItem OrderItem { get; set; } = null!;
    public Ingredient Ingredient { get; set; } = null!;
}

public sealed class OrderItemIngredientConfiguration : IEntityTypeConfiguration<OrderItemIngredient>
{
    public void Configure(EntityTypeBuilder<OrderItemIngredient> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.IngredientName).HasMaxLength(120).IsRequired();
        builder.Property(x => x.Action).HasConversion<string>().HasMaxLength(24).IsRequired();
        builder.Property(x => x.PriceDifference).HasPrecision(18, 2);
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.HasIndex(x => x.OrderItemId);
        builder.HasIndex(x => x.IngredientId);
        builder.HasOne(x => x.OrderItem).WithMany(x => x.Ingredients).HasForeignKey(x => x.OrderItemId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(x => x.Ingredient).WithMany().HasForeignKey(x => x.IngredientId).OnDelete(DeleteBehavior.Restrict);
    }
}
