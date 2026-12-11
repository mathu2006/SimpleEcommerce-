using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SimpleECommerce.Api.Data;

namespace SimpleECommerce.Api.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public DashboardController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var totalProducts = await _context.Products.CountAsync();

        var totalStockUnits = await _context.Inventory
            .Select(i => (long?)i.Quantity)
            .SumAsync() ?? 0;

        var lowStockProducts = await _context.Inventory
            .CountAsync(i => i.Quantity > 0 && i.Quantity <= 5);

        var outOfStockProducts = await _context.Inventory
            .CountAsync(i => i.Quantity == 0);

        var totalOrders = await _context.Orders.CountAsync();

        var confirmedOrders = await _context.Orders
            .CountAsync(o => o.OrderStatus == "Confirmed");

        var successfulRevenue = await _context.Payments
            .Where(p => p.PaymentStatus == "Success")
            .Select(p => (decimal?)p.Amount)
            .SumAsync() ?? 0m;

        return Ok(new
        {
            TotalProducts = totalProducts,
            TotalStockUnits = totalStockUnits,
            LowStockProducts = lowStockProducts,
            OutOfStockProducts = outOfStockProducts,
            TotalOrders = totalOrders,
            ConfirmedOrders = confirmedOrders,
            SuccessfulRevenue = successfulRevenue
        });
    }
}
