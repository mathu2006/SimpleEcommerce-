
using Moq;
using SimpleECommerce.Api.Interfaces;
using SimpleECommerce.Api.DTO;
using SimpleECommerce.Api.Models;
using SimpleECommerce.Api.Services;

namespace SimpleECommerce.Tests.Services;

public class ProductServiceTests
{
    private readonly Mock<IProductRepository> _mockRepository;
    private readonly ProductService _service;

    public ProductServiceTests()
    {
        _mockRepository = new Mock<IProductRepository>();
        _service = new ProductService(_mockRepository.Object);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllProducts()
    {
        var products = new List<Product>
        {
            new() { ProductId = 1, ProductName = "Laptop", Price = 45000 },
            new() { ProductId = 2, ProductName = "Mobile", Price = 20000 }
        };

        _mockRepository
            .Setup(r => r.GetAllAsync())
            .ReturnsAsync(products);

        var result = await _service.GetAllAsync();

        Assert.Equal(2, result.Count());
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsProduct_WhenProductExists()
    {
        var product = new Product
        {
            ProductId = 1,
            ProductName = "Laptop",
            Price = 45000
        };

        _mockRepository
            .Setup(r => r.GetByIdAsync(1))
            .ReturnsAsync(product);

        var result = await _service.GetByIdAsync(1);

        Assert.NotNull(result);
        Assert.Equal("Laptop", result.ProductName);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsNull_WhenProductDoesNotExist()
    {
        _mockRepository
            .Setup(r => r.GetByIdAsync(99))
            .ReturnsAsync((Product?)null);

        var result = await _service.GetByIdAsync(99);

        Assert.Null(result);
    }

    [Fact]
    public async Task AddAsync_CallsRepository()
    {
        var product = new Product { ProductName = "Laptop" };

        await _service.AddAsync(product);

        _mockRepository.Verify(
            r => r.AddAsync(product),
            Times.Once);
    }

    [Fact]
    public async Task UpdateAsync_CallsRepository()
    {
        var product = new Product { ProductId = 1 };

        await _service.UpdateAsync(product);

        _mockRepository.Verify(
            r => r.UpdateAsync(product),
            Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_CallsRepository()
    {
        var product = new Product { ProductId = 1 };

        await _service.DeleteAsync(product);

        _mockRepository.Verify(
            r => r.DeleteAsync(product),
            Times.Once);
    }

    [Fact]
    public async Task ExistsAsync_ReturnsTrue_WhenProductExists()
    {
        _mockRepository
            .Setup(r => r.ExistsAsync(1))
            .ReturnsAsync(true);

        var result = await _service.ExistsAsync(1);

        Assert.True(result);
    }

    [Fact]
    public async Task SearchAsync_CallsRepositoryAndReturnsPagedResult()
    {
        var request = new ProductSearchDto
        {
            SearchTerm = "Laptop",
            PageNumber = 1,
            PageSize = 10
        };

        var expected = new PagedResult<Product>
        {
            Items = new List<Product>
            {
                new() { ProductId = 1, ProductName = "Laptop", Price = 45000 }
            },
            TotalRecords = 1,
            PageNumber = 1,
            PageSize = 10,
            TotalPages = 1
        };

        _mockRepository
            .Setup(r => r.SearchAsync(request))
            .ReturnsAsync(expected);

        var result = await _service.SearchAsync(request);

        Assert.Single(result.Items);
        Assert.Equal(1, result.TotalRecords);

        _mockRepository.Verify(
            r => r.SearchAsync(request),
            Times.Once);
    }
}
