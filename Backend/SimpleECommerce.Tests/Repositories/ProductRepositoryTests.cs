
using Microsoft.EntityFrameworkCore;
using SimpleECommerce.Api.Data;
using SimpleECommerce.Api.Models;
using SimpleECommerce.Api.Repositories;

namespace SimpleECommerce.Tests.Repositories;

public class ProductRepositoryTests : IDisposable
{
    private readonly ApplicationDbContext _context;
    private readonly ProductRepository _repository;

    public ProductRepositoryTests()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);

        _repository = new ProductRepository(_context);

        var category = new Category
        {
            CategoryId = 1,
            CategoryName = "Electronics"
        };

        _context.Categories.Add(category);

        _context.Products.AddRange(
            new Product
            {
                ProductId = 1,
                ProductName = "Laptop",
                Price = 50000,
                CategoryId = 1,
                Category = category
            },
            new Product
            {
                ProductId = 2,
                ProductName = "Mouse",
                Price = 500,
                CategoryId = 1,
                Category = category
            });

        _context.SaveChanges();
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllProducts()
    {
        var result = await _repository.GetAllAsync();

        Assert.Equal(2, result.Count());
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsProduct_WhenProductExists()
    {
        var result = await _repository.GetByIdAsync(1);

        Assert.NotNull(result);
        Assert.Equal("Laptop", result.ProductName);
        Assert.NotNull(result.Category);
        Assert.Equal("Electronics", result.Category.CategoryName);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsNull_WhenProductDoesNotExist()
    {
        var result = await _repository.GetByIdAsync(100);

        Assert.Null(result);
    }

    [Fact]
    public async Task AddAsync_AddsProduct()
    {
        var product = new Product
        {
            ProductName = "Keyboard",
            Price = 1000,
            CategoryId = 1
        };

        await _repository.AddAsync(product);

        Assert.Equal(3, await _context.Products.CountAsync());
    }

    [Fact]
    public async Task UpdateAsync_UpdatesProduct()
    {
        var product = await _context.Products.FindAsync(1);

        Assert.NotNull(product);

        product.ProductName = "Updated Laptop";

        await _repository.UpdateAsync(product);

        var updated = await _context.Products.FindAsync(1);

        Assert.Equal("Updated Laptop", updated!.ProductName);
    }

    [Fact]
    public async Task DeleteAsync_RemovesProduct()
    {
        var product = await _context.Products.FindAsync(1);

        Assert.NotNull(product);

        await _repository.DeleteAsync(product);

        Assert.Equal(1, await _context.Products.CountAsync());
    }

    [Fact]
    public async Task ExistsAsync_ReturnsTrue_WhenProductExists()
    {
        var result = await _repository.ExistsAsync(1);

        Assert.True(result);
    }

    [Fact]
    public async Task ExistsAsync_ReturnsFalse_WhenProductDoesNotExist()
    {
        var result = await _repository.ExistsAsync(100);

        Assert.False(result);
    }

    public void Dispose()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}
