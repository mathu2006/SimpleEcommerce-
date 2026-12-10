using Microsoft.EntityFrameworkCore;
using SimpleECommerce.Api.Data;
using SimpleECommerce.Api.DTO;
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

        var electronics = new Category
        {
            CategoryId = 1,
            CategoryName = "Electronics"
        };

        var accessories = new Category
        {
            CategoryId = 2,
            CategoryName = "Accessories"
        };

        _context.Categories.AddRange(electronics, accessories);

        _context.Products.AddRange(
            new Product
            {
                ProductId = 1,
                ProductName = "Laptop",
                Description = "Gaming laptop",
                Price = 50000,
                CategoryId = 1,
                Category = electronics,
                CreatedAt = new DateTime(2026, 1, 1)
            },
            new Product
            {
                ProductId = 2,
                ProductName = "Mouse",
                Description = "Wireless mouse",
                Price = 500,
                CategoryId = 2,
                Category = accessories,
                CreatedAt = new DateTime(2026, 2, 1)
            },
            new Product
            {
                ProductId = 3,
                ProductName = "Keyboard",
                Description = "Mechanical keyboard",
                Price = 1500,
                CategoryId = 2,
                Category = accessories,
                CreatedAt = new DateTime(2026, 3, 1)
            });

        _context.SaveChanges();
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllProducts()
    {
        var result = await _repository.GetAllAsync();

        Assert.Equal(3, result.Count());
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
            ProductName = "Monitor",
            Price = 10000,
            CategoryId = 1
        };

        await _repository.AddAsync(product);

        Assert.Equal(4, await _context.Products.CountAsync());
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

        Assert.Equal(2, await _context.Products.CountAsync());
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

    [Fact]
    public async Task SearchAsync_FiltersByProductName()
    {
        var result = await _repository.SearchAsync(new ProductSearchDto
        {
            SearchTerm = "laptop"
        });

        Assert.Single(result.Items);
        Assert.Equal("Laptop", result.Items.First().ProductName);
    }

    [Fact]
    public async Task SearchAsync_FiltersByCategory()
    {
        var result = await _repository.SearchAsync(new ProductSearchDto
        {
            CategoryId = 2
        });

        Assert.Equal(2, result.TotalRecords);
        Assert.All(result.Items, product =>
            Assert.Equal(2, product.CategoryId));
    }

    [Fact]
    public async Task SearchAsync_FiltersByPriceRange()
    {
        var result = await _repository.SearchAsync(new ProductSearchDto
        {
            MinPrice = 500,
            MaxPrice = 1500
        });

        Assert.Equal(2, result.TotalRecords);
        Assert.All(result.Items, product =>
            Assert.InRange(product.Price, 500, 1500));
    }

    [Fact]
    public async Task SearchAsync_SortsByPriceDescending()
    {
        var result = await _repository.SearchAsync(new ProductSearchDto
        {
            SortBy = "price",
            SortOrder = "desc"
        });

        var prices = result.Items.Select(p => p.Price).ToList();

        Assert.Equal(new decimal[] { 50000, 1500, 500 }, prices);
    }

    [Fact]
    public async Task SearchAsync_ReturnsCorrectPage()
    {
        var result = await _repository.SearchAsync(new ProductSearchDto
        {
            PageNumber = 2,
            PageSize = 2
        });

        Assert.Equal(3, result.TotalRecords);
        Assert.Equal(2, result.PageNumber);
        Assert.Equal(2, result.PageSize);
        Assert.Equal(2, result.TotalPages);
        Assert.Single(result.Items);
        Assert.Equal("Keyboard", result.Items.First().ProductName);
    }

    public void Dispose()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}
