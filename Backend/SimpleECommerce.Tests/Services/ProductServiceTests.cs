
using SimpleECommerce.Api.Interfaces;
using SimpleECommerce.Api.Models;
using SimpleECommerce.Api.Services;

namespace SimpleECommerce.Tests.Services;

public class ProductServiceTests
{
    private readonly FakeProductRepository _repository;
    private readonly ProductService _service;

    public ProductServiceTests()
    {
        _repository = new FakeProductRepository();
        _service = new ProductService(_repository);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllProducts()
    {
        var result = await _service.GetAllAsync();

        Assert.Equal(2, result.Count());
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsProduct_WhenProductExists()
    {
        var result = await _service.GetByIdAsync(1);

        Assert.NotNull(result);
        Assert.Equal("Laptop", result.ProductName);
    }

    [Fact]
    public async Task AddAsync_AddsProduct()
    {
        var product = new Product
        {
            ProductId = 3,
            ProductName = "Keyboard",
            Price = 1000,
            CategoryId = 1
        };

        await _service.AddAsync(product);

        Assert.Equal(3, _repository.Products.Count);
    }

    [Fact]
    public async Task UpdateAsync_UpdatesProduct()
    {
        var product = _repository.Products[0];
        product.ProductName = "Updated Laptop";

        await _service.UpdateAsync(product);

        Assert.Equal("Updated Laptop",
            _repository.Products[0].ProductName);
    }

    [Fact]
    public async Task DeleteAsync_RemovesProduct()
    {
        var product = _repository.Products[0];

        await _service.DeleteAsync(product);

        Assert.Single(_repository.Products);
    }

    [Fact]
    public async Task ExistsAsync_ReturnsTrue_WhenProductExists()
    {
        var result = await _service.ExistsAsync(1);

        Assert.True(result);
    }

    [Fact]
    public async Task ExistsAsync_ReturnsFalse_WhenProductDoesNotExist()
    {
        var result = await _service.ExistsAsync(100);

        Assert.False(result);
    }
}

// Fake repository for testing
public class FakeProductRepository : IProductRepository
{
    public List<Product> Products { get; } =
    [
        new Product
        {
            ProductId = 1,
            ProductName = "Laptop",
            Price = 50000,
            CategoryId = 1
        },
        new Product
        {
            ProductId = 2,
            ProductName = "Mouse",
            Price = 500,
            CategoryId = 1
        }
    ];

    public Task<IEnumerable<Product>> GetAllAsync()
    {
        return Task.FromResult<IEnumerable<Product>>(Products);
    }

    public Task<Product?> GetByIdAsync(int id)
    {
        return Task.FromResult(
            Products.FirstOrDefault(p => p.ProductId == id));
    }

    public Task AddAsync(Product product)
    {
        Products.Add(product);
        return Task.CompletedTask;
    }

    public Task UpdateAsync(Product product)
    {
        return Task.CompletedTask;
    }

    public Task DeleteAsync(Product product)
    {
        Products.Remove(product);
        return Task.CompletedTask;
    }

    public Task<bool> ExistsAsync(int id)
    {
        return Task.FromResult(
            Products.Any(p => p.ProductId == id));
    }
}
