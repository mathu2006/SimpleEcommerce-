using SimpleECommerce.Api.DTO;
using SimpleECommerce.Api.Interfaces;
using SimpleECommerce.Api.Models;

namespace SimpleECommerce.Api.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _repository;

    public ProductService(IProductRepository repository)
    {
        _repository = repository;
    }

    public async Task<IEnumerable<Product>> GetAllAsync()
        => await _repository.GetAllAsync();

    public async Task<Product?> GetByIdAsync(int id)
        => await _repository.GetByIdAsync(id);

    public async Task<PagedResult<Product>> SearchAsync(ProductSearchDto request)
        => await _repository.SearchAsync(request);

    public async Task AddAsync(Product product)
        => await _repository.AddAsync(product);

    public async Task UpdateAsync(Product product)
        => await _repository.UpdateAsync(product);

    public async Task DeleteAsync(Product product)
        => await _repository.DeleteAsync(product);

    public async Task<bool> ExistsAsync(int id)
        => await _repository.ExistsAsync(id);
}
