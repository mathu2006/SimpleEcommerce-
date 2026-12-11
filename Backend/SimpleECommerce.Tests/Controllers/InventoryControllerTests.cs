using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SimpleECommerce.Api.Controllers;
using SimpleECommerce.Api.DTO;
using SimpleECommerce.Api.Models;
using SimpleECommerce.Tests.Data;

namespace SimpleECommerce.Tests.Controllers;

public class InventoryControllerTests : IDisposable
{
    private readonly SqliteTestDatabase _database;
    private readonly InventoryController _controller;

    private const int ProductId = 1;

    public InventoryControllerTests()
    {
        _database = new SqliteTestDatabase();
        _controller = new InventoryController(_database.Context);

        var category = new Category
        {
            CategoryId = 1,
            CategoryName = "Electronics"
        };

        var product = new Product
        {
            ProductId = ProductId,
            ProductName = "Laptop",
            Price = 50000,
            CategoryId = 1,
            Category = category
        };

        _database.Context.Categories.Add(category);
        _database.Context.Products.Add(product);

        _database.Context.Inventory.Add(new Inventory
        {
            InventoryId = 1,
            ProductId = ProductId,
            Product = product,
            Quantity = 10,
            LastUpdated = DateTime.UtcNow
        });

        _database.Context.SaveChanges();
    }

    [Fact]
    public async Task GetAll_ReturnsInventoryWithProductDetails()
    {
        var result = await _controller.GetAll();

        var okResult = Assert.IsType<OkObjectResult>(result);
        Assert.NotNull(okResult.Value);
    }

    [Fact]
    public async Task GetLowStock_ReturnsProductsBelowThreshold()
    {
        var result = await _controller.GetLowStock(5);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var items = Assert.IsAssignableFrom<IEnumerable<object>>(okResult.Value);

        Assert.Empty(items);
    }

    [Fact]
    public async Task GetLowStock_ReturnsBadRequest_WhenThresholdIsNegative()
    {
        var result = await _controller.GetLowStock(-1);

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task AdjustStock_IncreasesQuantity_WhenChangeIsPositive()
    {
        var result = await _controller.AdjustStock(
            ProductId,
            new StockAdjustmentDto { QuantityChange = 5 });

        Assert.IsType<OkObjectResult>(result);

        var inventory = await _database.Context.Inventory
            .FirstAsync(i => i.ProductId == ProductId);

        Assert.Equal(15, inventory.Quantity);
    }

    [Fact]
    public async Task AdjustStock_DecreasesQuantity_WhenChangeIsNegative()
    {
        var result = await _controller.AdjustStock(
            ProductId,
            new StockAdjustmentDto { QuantityChange = -3 });

        Assert.IsType<OkObjectResult>(result);

        var inventory = await _database.Context.Inventory
            .FirstAsync(i => i.ProductId == ProductId);

        Assert.Equal(7, inventory.Quantity);
    }

    [Fact]
    public async Task AdjustStock_ReturnsBadRequest_WhenQuantityBecomesNegative()
    {
        var result = await _controller.AdjustStock(
            ProductId,
            new StockAdjustmentDto { QuantityChange = -15 });

        Assert.IsType<BadRequestObjectResult>(result);

        var inventory = await _database.Context.Inventory
            .FirstAsync(i => i.ProductId == ProductId);

        Assert.Equal(10, inventory.Quantity);
    }

    [Fact]
    public async Task AdjustStock_ReturnsBadRequest_WhenChangeIsZero()
    {
        var result = await _controller.AdjustStock(
            ProductId,
            new StockAdjustmentDto { QuantityChange = 0 });

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task AdjustStock_ReturnsNotFound_WhenInventoryDoesNotExist()
    {
        var result = await _controller.AdjustStock(
            999,
            new StockAdjustmentDto { QuantityChange = 5 });

        Assert.IsType<NotFoundObjectResult>(result);
    }

    public void Dispose()
    {
        _database.Dispose();
    }
}
