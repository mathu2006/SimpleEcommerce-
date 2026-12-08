
using Microsoft.EntityFrameworkCore;
using SimpleECommerce.Api.Data;
using SimpleECommerce.Api.Models;
using SimpleECommerce.Api.Repositories;
using SimpleECommerce.Api.Services;

namespace SimpleECommerce.Tests.Services;

public class CategoryServiceTests : IDisposable
{
    private readonly ApplicationDbContext _context;
    private readonly CategoryService _service;

    public CategoryServiceTests()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);

        var repository = new CategoryRepository(_context);
        _service = new CategoryService(repository);

        _context.Categories.AddRange(
            new Category
            {
                CategoryId = 1,
                CategoryName = "Electronics"
            },
            new Category
            {
                CategoryId = 2,
                CategoryName = "Food"
            });

        _context.SaveChanges();
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllCategories()
    {
        var result = await _service.GetAllAsync();

        Assert.Equal(2, result.Count());
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsCategory_WhenCategoryExists()
    {
        var result = await _service.GetByIdAsync(1);

        Assert.NotNull(result);
        Assert.Equal("Electronics", result.CategoryName);
    }

    [Fact]
    public async Task AddAsync_AddsCategory()
    {
        var category = new Category
        {
            CategoryName = "Books"
        };

        await _service.AddAsync(category);

        Assert.Equal(3, await _context.Categories.CountAsync());
    }

    [Fact]
    public async Task UpdateAsync_UpdatesCategory()
    {
        var category = await _context.Categories.FindAsync(1);

        Assert.NotNull(category);

        category.CategoryName = "Updated Electronics";

        await _service.UpdateAsync(category);

        var updated = await _context.Categories.FindAsync(1);

        Assert.Equal("Updated Electronics", updated!.CategoryName);
    }

    [Fact]
    public async Task DeleteAsync_RemovesCategory_WhenNoProductsExist()
    {
        var category = await _context.Categories.FindAsync(1);

        Assert.NotNull(category);

        await _service.DeleteAsync(category);

        Assert.Equal(1, await _context.Categories.CountAsync());
    }

    [Fact]
    public async Task ExistsAsync_ReturnsTrue_WhenCategoryExists()
    {
        var result = await _service.ExistsAsync(1);

        Assert.True(result);
    }

    [Fact]
    public async Task ExistsAsync_ReturnsFalse_WhenCategoryDoesNotExist()
    {
        var result = await _service.ExistsAsync(100);

        Assert.False(result);
    }

    public void Dispose()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}
