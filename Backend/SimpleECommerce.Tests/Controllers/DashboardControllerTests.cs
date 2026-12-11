using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SimpleECommerce.Api.Controllers;
using SimpleECommerce.Api.Models;
using SimpleECommerce.Tests.Data;

namespace SimpleECommerce.Tests.Controllers;

public class DashboardControllerTests : IDisposable
{
    private readonly SqliteTestDatabase _database;
    private readonly DashboardController _controller;

    public DashboardControllerTests()
    {
        _database = new SqliteTestDatabase();
        _controller = new DashboardController(_database.Context);

        var category = new Category
        {
            CategoryId = 1,
            CategoryName = "Electronics"
        };

        _database.Context.Categories.Add(category);

        var products = new List<Product>
        {
            new()
            {
                ProductId = 1,
                ProductName = "Laptop",
                Price = 50000,
                CategoryId = 1,
                Category = category
            },
            new()
            {
                ProductId = 2,
                ProductName = "Mouse",
                Price = 500,
                CategoryId = 1,
                Category = category
            },
            new()
            {
                ProductId = 3,
                ProductName = "Keyboard",
                Price = 1000,
                CategoryId = 1,
                Category = category
            }
        };

        _database.Context.Products.AddRange(products);

        _database.Context.Inventory.AddRange(
            new Inventory
            {
                ProductId = 1,
                Product = products[0],
                Quantity = 10
            },
            new Inventory
            {
                ProductId = 2,
                Product = products[1],
                Quantity = 3
            },
            new Inventory
            {
                ProductId = 3,
                Product = products[2],
                Quantity = 0
            });

        var user = new User
        {
            UserId = 1,
            FullName = "Test Admin",
            Email = "admin@example.com",
            PasswordHash = "hashed-password",
            Role = "Admin"
        };

        _database.Context.Users.Add(user);

        var confirmedOrder = new Order
        {
            OrderId = 1,
            UserId = 1,
            User = user,
            FullName = "Test Customer",
            Email = "customer@example.com",
            DeliveryAddress = "Test Address",
            PhoneNumber = "9876543210",
            TotalAmount = 50000,
            OrderStatus = "Confirmed"
        };

        var pendingOrder = new Order
        {
            OrderId = 2,
            UserId = 1,
            User = user,
            FullName = "Test Customer",
            Email = "customer@example.com",
            DeliveryAddress = "Test Address",
            PhoneNumber = "9876543210",
            TotalAmount = 500,
            OrderStatus = "Pending"
        };

        _database.Context.Orders.AddRange(confirmedOrder, pendingOrder);

        _database.Context.Payments.AddRange(
            new Payment
            {
                OrderId = 1,
                Order = confirmedOrder,
                Amount = 50000,
                PaymentMethod = "Card",
                PaymentStatus = "Success"
            },
            new Payment
            {
                OrderId = 2,
                Order = pendingOrder,
                Amount = 500,
                PaymentMethod = "UPI",
                PaymentStatus = "Pending"
            });

        _database.Context.SaveChanges();
    }

    [Fact]
    public async Task GetSummary_ReturnsCorrectProductAndStockCounts()
    {
        var result = await _controller.GetSummary();

        var okResult = Assert.IsType<OkObjectResult>(result);
        Assert.NotNull(okResult.Value);

        var summary = okResult.Value;

        Assert.Equal(3, (int)summary.GetType()
            .GetProperty("TotalProducts")!.GetValue(summary)!);

        Assert.Equal(13L, (long)summary.GetType()
            .GetProperty("TotalStockUnits")!.GetValue(summary)!);

        Assert.Equal(1, (int)summary.GetType()
            .GetProperty("LowStockProducts")!.GetValue(summary)!);

        Assert.Equal(1, (int)summary.GetType()
            .GetProperty("OutOfStockProducts")!.GetValue(summary)!);
    }

    [Fact]
    public async Task GetSummary_ReturnsCorrectOrderAndRevenueCounts()
    {
        var result = await _controller.GetSummary();

        var okResult = Assert.IsType<OkObjectResult>(result);
        Assert.NotNull(okResult.Value);

        var summary = okResult.Value;

        Assert.Equal(2, (int)summary.GetType()
            .GetProperty("TotalOrders")!.GetValue(summary)!);

        Assert.Equal(1, (int)summary.GetType()
            .GetProperty("ConfirmedOrders")!.GetValue(summary)!);

        Assert.Equal(50000m, (decimal)summary.GetType()
            .GetProperty("SuccessfulRevenue")!.GetValue(summary)!);
    }

    public void Dispose()
    {
        _database.Dispose();
    }
}
