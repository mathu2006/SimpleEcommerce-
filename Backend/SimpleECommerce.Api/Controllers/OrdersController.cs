using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SimpleECommerce.Api.Data;
using SimpleECommerce.Api.DTO;
using SimpleECommerce.Api.Interfaces;
using SimpleECommerce.Api.Models;
using System.Security.Claims;

namespace SimpleECommerce.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IPaymentSimulator _paymentSimulator;

    public OrdersController(
        ApplicationDbContext context,
        IPaymentSimulator paymentSimulator)
    {
        _context = context;
        _paymentSimulator = paymentSimulator;
    }

    private bool IsCurrentUser(int userId)
    {
        var loggedInUserId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        return int.TryParse(loggedInUserId, out var id)
               && id == userId;
    }

    // GET: api/Orders/admin/all
    [Authorize(Roles = "Admin")]
    [HttpGet("admin/all")]
    public async Task<IActionResult> GetAllOrders()
    {
        var orders = await _context.Orders
            .Include(o => o.User)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Include(o => o.Payments)
            .OrderByDescending(o => o.OrderDate)
            .Select(o => new
            {
                o.OrderId,
                o.UserId,
                CustomerName = o.User != null ? o.User.FullName : "Unknown",
                CustomerEmail = o.User != null ? o.User.Email : "",
                o.OrderDate,
                o.OrderStatus,
                o.TotalAmount,
                Items = o.OrderItems.Select(oi => new
                {
                    oi.OrderItemId,
                    oi.ProductId,
                    ProductName = oi.Product != null
                        ? oi.Product.ProductName
                        : "Product unavailable",
                    oi.Quantity,
                    oi.UnitPrice
                }),
                Payments = o.Payments.Select(p => new
                {
                    p.PaymentId,
                    p.Amount,
                    p.PaymentStatus,
                    p.PaymentDate,
                    p.PaymentMethod
                })
            })
            .ToListAsync();

        return Ok(orders);
    }

    // GET: api/Orders/{userId}
    [HttpGet("{userId}")]
    public async Task<IActionResult> GetUserOrders(int userId)
    {
        if (!IsCurrentUser(userId))
            return Forbid();

        var userExists = await _context.Users
            .AnyAsync(u => u.UserId == userId);

        if (!userExists)
            return NotFound("User not found.");

        var orders = await _context.Orders
            .Where(o => o.UserId == userId)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Include(o => o.Payments)
            .ToListAsync();

        return Ok(orders);
    }

    // GET: api/Orders/details/{orderId}
    [HttpGet("details/{orderId}")]
    public async Task<IActionResult> GetOrderById(int orderId)
    {
        var order = await _context.Orders
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Include(o => o.Payments)
            .FirstOrDefaultAsync(o => o.OrderId == orderId);

        if (order == null)
            return NotFound("Order not found.");

        if (!IsCurrentUser(order.UserId) &&
            !User.IsInRole("Admin"))
            return Forbid();

        return Ok(order);
    }

    // POST: api/Orders?userId=1
    [HttpPost]
    public async Task<IActionResult> CreateOrder(
        int userId,
        [FromBody] CreateOrderRequestDto request)
    {
        if (!IsCurrentUser(userId))
            return Forbid();

        var userExists = await _context.Users
            .AnyAsync(u => u.UserId == userId);

        if (!userExists)
            return NotFound("User not found.");

        if (string.IsNullOrWhiteSpace(request.PaymentMethod))
            return BadRequest("Payment method is required.");

        var paymentMethod = request.PaymentMethod.Trim();

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        var cart = await _context.Carts
            .Include(c => c.CartItems)
                .ThenInclude(ci => ci.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (cart == null || !cart.CartItems.Any())
            return BadRequest("Cart is empty.");

        foreach (var item in cart.CartItems)
        {
            if (item.Product is null)
                return BadRequest(
                    "Product details not found for a cart item.");

            var inventory = await _context.Inventory
                .FirstOrDefaultAsync(i => i.ProductId == item.ProductId);

            if (inventory == null ||
                inventory.Quantity < item.Quantity)
            {
                return BadRequest(
                    $"Insufficient stock for {item.Product.ProductName}.");
            }
        }

        var order = new Order
        {
            UserId = userId,
            FullName = request.FullName.Trim(),
            Email = request.Email.Trim(),
            DeliveryAddress = request.DeliveryAddress.Trim(),
            PhoneNumber = request.PhoneNumber.Trim(),
            OrderDate = DateTime.UtcNow,
            OrderStatus = "Pending",
            TotalAmount = cart.CartItems.Sum(
                item => item.Product!.Price * item.Quantity),
            OrderItems = cart.CartItems.Select(item => new OrderItem
            {
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                UnitPrice = item.Product!.Price
            }).ToList()
        };

        foreach (var item in cart.CartItems)
        {
            var inventory = await _context.Inventory
                .FirstAsync(i => i.ProductId == item.ProductId);

            inventory.Quantity -= item.Quantity;
        }

        _context.Orders.Add(order);
        _context.CartItems.RemoveRange(cart.CartItems);

        await _context.SaveChangesAsync();

        var isCashOnDelivery = paymentMethod == "CashOnDelivery";

        var paymentSucceeded = isCashOnDelivery ||
            await _paymentSimulator.ProcessPaymentAsync(
                order.TotalAmount,
                paymentMethod);

        if (!paymentSucceeded)
        {
            await transaction.RollbackAsync();

            return BadRequest(
                "Payment failed. Your cart and stock have been restored. Please try again.");
        }

        var payment = new Payment
        {
            OrderId = order.OrderId,
            Amount = order.TotalAmount,
            PaymentMethod = paymentMethod,
            PaymentStatus = isCashOnDelivery
                ? "Pending"
                : "Success",
            TransactionId = isCashOnDelivery
                ? null
                : $"SIM-{Guid.NewGuid():N}",
            PaymentDate = DateTime.UtcNow
        };

        order.OrderStatus = "Confirmed";
        order.Payments.Add(payment);

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return CreatedAtAction(
            nameof(GetOrderById),
            new { orderId = order.OrderId },
            order);
    }
}
