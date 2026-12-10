using SimpleECommerce.Api.DTO;
using SimpleECommerce.Api.Models;

namespace SimpleECommerce.Api.Interfaces;

public interface IProductRepository
{
    Task<IEnumerable<Product>> GetAllAsync();
    Task<Product?> GetByIdAsync(int id);
    Task<PagedResult<Product>> SearchAsync(ProductSearchDto request);
    Task AddAsync(Product product);
    Task UpdateAsync(Product product);
    Task DeleteAsync(Product product);
    Task<bool> ExistsAsync(int id);
}
