
using Moq;
using SimpleECommerce.Api.Interfaces;
using SimpleECommerce.Api.Models;
using SimpleECommerce.Api.Services;

namespace SimpleECommerce.Tests.Services;

public class CategoryServiceTests
{
    private readonly Mock<ICategoryRepository> _mockRepository;
    private readonly CategoryService _service;

    public CategoryServiceTests()
    {
        _mockRepository = new Mock<ICategoryRepository>();
        _service = new CategoryService(_mockRepository.Object);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllCategories()
    {
        var categories = new List<Category>
        {
            new() { CategoryId = 1, CategoryName = "Electronics" },
            new() { CategoryId = 2, CategoryName = "Clothing" }
        };

        _mockRepository
            .Setup(r => r.GetAllAsync())
            .ReturnsAsync(categories);

        var result = await _service.GetAllAsync();

        Assert.Equal(2, result.Count());
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsCategory_WhenExists()
    {
        var category = new Category
        {
            CategoryId = 1,
            CategoryName = "Electronics"
        };

        _mockRepository
            .Setup(r => r.GetByIdAsync(1))
            .ReturnsAsync(category);

        var result = await _service.GetByIdAsync(1);

        Assert.NotNull(result);
        Assert.Equal("Electronics", result.CategoryName);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsNull_WhenNotExists()
    {
        _mockRepository
            .Setup(r => r.GetByIdAsync(99))
            .ReturnsAsync((Category?)null);

        var result = await _service.GetByIdAsync(99);

        Assert.Null(result);
    }

    [Fact]
    public async Task AddAsync_CallsRepository()
    {
        var category = new Category { CategoryName = "Books" };

        await _service.AddAsync(category);

        _mockRepository.Verify(
            r => r.AddAsync(category),
            Times.Once);
    }

    [Fact]
    public async Task UpdateAsync_CallsRepository()
    {
        var category = new Category { CategoryId = 1 };

        await _service.UpdateAsync(category);

        _mockRepository.Verify(
            r => r.UpdateAsync(category),
            Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_CallsRepository()
    {
        var category = new Category { CategoryId = 1 };

        await _service.DeleteAsync(category);

        _mockRepository.Verify(
            r => r.DeleteAsync(category),
            Times.Once);
    }

    [Fact]
    public async Task ExistsAsync_ReturnsTrue_WhenCategoryExists()
    {
        _mockRepository
            .Setup(r => r.ExistsAsync(1))
            .ReturnsAsync(true);

        var result = await _service.ExistsAsync(1);

        Assert.True(result);
    }
}
