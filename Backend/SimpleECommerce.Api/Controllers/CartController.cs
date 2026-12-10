using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SimpleECommerce.Api.Data;
using SimpleECommerce.Api.Models;
using System.Security.Claims;

namespace SimpleECommerce.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class CartController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CartController(ApplicationDbContext context)
    {
        _context = context;
    }

    private bool IsCurrentUser(int userId)
    {
        var loggedInUserId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        return int.TryParse(loggedInUserId, out var id)
               && id == userId;
    }

    // GET: api/Cart/{userId}
    [HttpGet("{userId}")]
    public async Task<IActionResult> GetCart(int userId)
    {
        if (!IsCurrentUser(userId))
            return Forbid();

        var cart = await _context.Carts
            .Include(c => c.CartItems)
            .ThenInclude(ci => ci.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (cart == null)
            return NotFound("Cart not found.");

        return Ok(cart);
    }

    // POST: api/Cart/{userId}/items?productId=1&quantity=2
    [HttpPost("{userId}/items")]
    public async Task<IActionResult> AddToCart(
        int userId,
        int productId,
        int quantity)
    {
        if (!IsCurrentUser(userId))
            return Forbid();

        if (quantity <= 0)
            return BadRequest("Quantity must be greater than zero.");

        var userExists = await _context.Users
            .AnyAsync(u => u.UserId == userId);

        if (!userExists)
            return NotFound("User not found.");

        var product = await _context.Products
            .FindAsync(productId);

        if (product == null)
            return NotFound("Product not found.");

        var inventory = await _context.Inventory
            .FirstOrDefaultAsync(i => i.ProductId == productId);

        if (inventory == null)
            return NotFound("Product inventory not found.");

        var cart = await _context.Carts
            .Include(c => c.CartItems)
            .FirstOrDefaultAsync(c => c.UserId == userId);

        var existingItem = cart?.CartItems
            .FirstOrDefault(ci => ci.ProductId == productId);

        var requestedQuantity = quantity +
            (existingItem?.Quantity ?? 0);

        if (requestedQuantity > inventory.Quantity)
            return Conflict($"Only {inventory.Quantity} items are available in stock.");

        if (cart == null)
        {
            cart = new Cart { UserId = userId };

            _context.Carts.Add(cart);
            await _context.SaveChangesAsync();
        }

        if (existingItem != null)
        {
            existingItem.Quantity = requestedQuantity;
        }
        else
        {
            cart.CartItems.Add(new CartItem
            {
                ProductId = productId,
                Quantity = quantity
            });
        }

        await _context.SaveChangesAsync();

        return Ok("Product added to cart successfully.");
    }

    // PUT: api/Cart/{userId}/items/{productId}?quantity=3
    [HttpPut("{userId}/items/{productId}")]
    public async Task<IActionResult> UpdateCartItemQuantity(
        int userId,
        int productId,
        int quantity)
    {
        if (!IsCurrentUser(userId))
            return Forbid();

        if (quantity <= 0)
            return BadRequest("Quantity must be greater than zero.");

        var cart = await _context.Carts
            .Include(c => c.CartItems)
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (cart == null)
            return NotFound("Cart not found.");

        var item = cart.CartItems
            .FirstOrDefault(ci => ci.ProductId == productId);

        if (item == null)
            return NotFound("Product not found in cart.");

        var inventory = await _context.Inventory
            .FirstOrDefaultAsync(i => i.ProductId == productId);

        if (inventory == null)
            return NotFound("Product inventory not found.");

        if (quantity > inventory.Quantity)
            return Conflict($"Only {inventory.Quantity} items are available in stock.");

        item.Quantity = quantity;

        await _context.SaveChangesAsync();

        return Ok("Cart quantity updated successfully.");
    }

    // DELETE: api/Cart/{userId}/items/{productId}
    [HttpDelete("{userId}/items/{productId}")]
    public async Task<IActionResult> RemoveFromCart(
        int userId,
        int productId)
    {
        if (!IsCurrentUser(userId))
            return Forbid();

        var cart = await _context.Carts
            .Include(c => c.CartItems)
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (cart == null)
            return NotFound("Cart not found.");

        var item = cart.CartItems
            .FirstOrDefault(ci => ci.ProductId == productId);

        if (item == null)
            return NotFound("Product not found in cart.");

        _context.CartItems.Remove(item);

        await _context.SaveChangesAsync();

        return Ok("Product removed from cart.");
    }
}
