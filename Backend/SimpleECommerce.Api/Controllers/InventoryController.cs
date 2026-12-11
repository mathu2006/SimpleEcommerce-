using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SimpleECommerce.Api.Data;
using SimpleECommerce.Api.DTO;

namespace SimpleECommerce.Api.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/[controller]")]
public class InventoryController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public InventoryController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var inventory = await _context.Inventory
            .Include(i => i.Product)
                .ThenInclude(p => p!.Category)
            .OrderBy(i => i.Product!.ProductName)
            .Select(i => new
            {
                i.InventoryId,
                i.ProductId,
                ProductName = i.Product!.ProductName,
                CategoryName = i.Product.Category!.CategoryName,
                i.Quantity,
                i.LastUpdated
            })
            .ToListAsync();

        return Ok(inventory);
    }

    [HttpGet("low-stock")]
    public async Task<IActionResult> GetLowStock([FromQuery] int threshold = 5)
    {
        if (threshold < 0)
            return BadRequest("Stock threshold cannot be negative.");

        var inventory = await _context.Inventory
            .Include(i => i.Product)
            .Where(i => i.Quantity <= threshold)
            .OrderBy(i => i.Quantity)
            .Select(i => new
            {
                i.ProductId,
                ProductName = i.Product!.ProductName,
                i.Quantity,
                i.LastUpdated,
                StockStatus = i.Quantity == 0 ? "Out of Stock" : "Low Stock"
            })
            .ToListAsync();

        return Ok(inventory);
    }

    [HttpPut("{productId:int}/adjust")]
    public async Task<IActionResult> AdjustStock(
        int productId,
        [FromBody] StockAdjustmentDto request)
    {
        if (request.QuantityChange == 0)
            return BadRequest("Quantity change cannot be zero.");

        var inventory = await _context.Inventory
            .Include(i => i.Product)
            .FirstOrDefaultAsync(i => i.ProductId == productId);

        if (inventory == null)
            return NotFound("Inventory record not found.");

        var updatedQuantity = inventory.Quantity + request.QuantityChange;

        if (updatedQuantity < 0)
            return BadRequest("Stock quantity cannot become negative.");

        inventory.Quantity = updatedQuantity;
        inventory.LastUpdated = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            inventory.ProductId,
            ProductName = inventory.Product!.ProductName,
            inventory.Quantity,
            inventory.LastUpdated,
            Message = "Stock updated successfully."
        });
    }
}
