using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SimpleECommerce.Api.Controllers;
using SimpleECommerce.Api.Data;
using SimpleECommerce.Api.Models;
using System.Security.Claims;

namespace SimpleECommerce.Tests.Controllers;

public class CartControllerTests : IDisposable
{
    private readonly ApplicationDbContext _context;
    private readonly CartController _controller;

    private const int UserId = 1;
    private const int ProductId = 1;

    public CartControllerTests()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);

        _context.Users.Add(new User
        {
            UserId = UserId,
            FullName = "Test User",
            Email = "test@example.com",
            PasswordHash = "hashed-password",
            Role = "Customer"
        });

        var category = new Category
        {
            CategoryId = 1,
            CategoryName = "Electronics"
        };

        var product = new Product
        {
            ProductId = ProductId,
            ProductName = "Laptop",
            Price = 50000,
            CategoryId = 1,
            Category = category
        };

        _context.Categories.Add(category);
        _context.Products.Add(product);

        _context.Inventory.Add(new Inventory
        {
            InventoryId = 1,
            ProductId = ProductId,
            Quantity = 10,
            Product = product
        });

        _context.SaveChanges();

        _controller = new CartController(_context);
        SetLoggedInUser(UserId);
    }

    private void SetLoggedInUser(int userId)
    {
        var identity = new ClaimsIdentity(
            new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId.ToString())
            },
            "TestAuthentication");

        _controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(identity)
            }
        };
    }

    private async Task<Cart> CreateCartWithItemAsync(int quantity = 2)
    {
        var cart = new Cart
        {
            UserId = UserId,
            CartItems =
            [
                new CartItem
                {
                    ProductId = ProductId,
                    Quantity = quantity
                }
            ]
        };

        _context.Carts.Add(cart);
        await _context.SaveChangesAsync();

        return cart;
    }

    [Fact]
    public async Task GetCart_ReturnsCart_WhenCartExists()
    {
        await CreateCartWithItemAsync();

        var result = await _controller.GetCart(UserId);

        var okResult = Assert.IsType<OkObjectResult>(result);
        Assert.NotNull(okResult.Value);
    }

    [Fact]
    public async Task GetCart_ReturnsForbid_WhenUserIdDoesNotMatch()
    {
        var result = await _controller.GetCart(2);

        Assert.IsType<ForbidResult>(result);
    }

    [Fact]
    public async Task AddToCart_AddsProduct_WhenStockIsAvailable()
    {
        var result = await _controller.AddToCart(UserId, ProductId, 2);

        Assert.IsType<OkObjectResult>(result);

        var cart = await _context.Carts
            .Include(c => c.CartItems)
            .FirstAsync();

        Assert.Single(cart.CartItems);
        Assert.Equal(2, cart.CartItems.First().Quantity);
    }

    [Fact]
    public async Task AddToCart_ReturnsConflict_WhenQuantityExceedsStock()
    {
        var result = await _controller.AddToCart(UserId, ProductId, 11);

        Assert.IsType<ConflictObjectResult>(result);
        Assert.Empty(await _context.Carts.ToListAsync());
    }

    [Fact]
    public async Task AddToCart_ReturnsBadRequest_WhenQuantityIsZero()
    {
        var result = await _controller.AddToCart(UserId, ProductId, 0);

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task AddToCart_IncreasesExistingItemQuantity()
    {
        await CreateCartWithItemAsync(2);

        var result = await _controller.AddToCart(UserId, ProductId, 3);

        Assert.IsType<OkObjectResult>(result);

        var item = await _context.CartItems.FirstAsync();
        Assert.Equal(5, item.Quantity);
    }

    [Fact]
    public async Task UpdateCartItemQuantity_UpdatesQuantity_WhenStockIsAvailable()
    {
        await CreateCartWithItemAsync();

        var result = await _controller.UpdateCartItemQuantity(
            UserId, ProductId, 5);

        Assert.IsType<OkObjectResult>(result);

        var item = await _context.CartItems.FirstAsync();
        Assert.Equal(5, item.Quantity);
    }

    [Fact]
    public async Task UpdateCartItemQuantity_ReturnsConflict_WhenQuantityExceedsStock()
    {
        await CreateCartWithItemAsync();

        var result = await _controller.UpdateCartItemQuantity(
            UserId, ProductId, 11);

        Assert.IsType<ConflictObjectResult>(result);

        var item = await _context.CartItems.FirstAsync();
        Assert.Equal(2, item.Quantity);
    }

    [Fact]
    public async Task RemoveFromCart_RemovesItem_WhenItemExists()
    {
        await CreateCartWithItemAsync();

        var result = await _controller.RemoveFromCart(UserId, ProductId);

        Assert.IsType<OkObjectResult>(result);
        Assert.Empty(await _context.CartItems.ToListAsync());
    }

    public void Dispose()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}
