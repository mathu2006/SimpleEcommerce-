using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using SimpleECommerce.Api.Controllers;
using SimpleECommerce.Api.DTO;
using SimpleECommerce.Api.Interfaces;
using SimpleECommerce.Api.Models;
using SimpleECommerce.Tests.Data;

namespace SimpleECommerce.Tests.Controllers;

public class OrdersControllerTests
{
    private static async Task<(
        SqliteTestDatabase Database,
        OrdersController Controller,
        Mock<IPaymentSimulator> PaymentSimulator)> CreateTestSetup(
            bool paymentSuccess)
    {
        var database = new SqliteTestDatabase();
        var context = database.Context;

        var user = new User
        {
            UserId = 1,
            FullName = "Test Customer",
            Email = "customer@test.com",
            PasswordHash = "test-hash",
            Role = "Customer"
        };

        var category = new Category
        {
            CategoryName = "Test Category"
        };

        var product = new Product
        {
            ProductName = "Test Product",
            Price = 100,
            Category = category
        };

        var inventory = new Inventory
        {
            Product = product,
            Quantity = 10
        };

        var cart = new Cart
        {
            User = user,
            CartItems = new List<CartItem>
            {
                new CartItem
                {
                    Product = product,
                    Quantity = 2
                }
            }
        };

        context.Users.Add(user);
        context.Categories.Add(category);
        context.Products.Add(product);
        context.Inventory.Add(inventory);
        context.Carts.Add(cart);

        await context.SaveChangesAsync();

        var paymentSimulator = new Mock<IPaymentSimulator>();

        paymentSimulator
            .Setup(p => p.ProcessPaymentAsync(
                It.IsAny<decimal>(),
                It.IsAny<string>()))
            .ReturnsAsync(paymentSuccess);

        var controller = new OrdersController(
            context,
            paymentSimulator.Object);

        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(
                    new ClaimsIdentity(
                        new[]
                        {
                            new Claim(ClaimTypes.NameIdentifier, "1"),
                            new Claim(ClaimTypes.Role, "Customer")
                        },
                        "TestAuthentication"))
            }
        };

        return (database, controller, paymentSimulator);
    }

    private static CreateOrderRequestDto CreateRequest(string paymentMethod)
    {
        return new CreateOrderRequestDto
        {
            FullName = "Test Customer",
            Email = "customer@test.com",
            DeliveryAddress = "12 Test Street, Chennai, Tamil Nadu",
            PhoneNumber = "9876543210",
            PaymentMethod = paymentMethod
        };
    }

    [Fact]
    public async Task CreateOrder_WhenPaymentSucceeds_CreatesOrderAndClearsCart()
    {
        var (database, controller, _) =
            await CreateTestSetup(paymentSuccess: true);

        using (database)
        {
            var result = await controller.CreateOrder(1, CreateRequest("UPI"));

            Assert.IsType<CreatedAtActionResult>(result);

            var context = database.Context;

            Assert.Equal(1, await context.Orders.CountAsync());
            Assert.Equal(1, await context.OrderItems.CountAsync());
            Assert.Equal(1, await context.Payments.CountAsync());
            Assert.Equal(0, await context.CartItems.CountAsync());

            var inventory = await context.Inventory.SingleAsync();
            Assert.Equal(8, inventory.Quantity);

            var order = await context.Orders.SingleAsync();

            Assert.Equal(200, order.TotalAmount);
            Assert.Equal("Confirmed", order.OrderStatus);
            Assert.Equal("Test Customer", order.FullName);
            Assert.Equal("customer@test.com", order.Email);
            Assert.Equal("12 Test Street, Chennai, Tamil Nadu", order.DeliveryAddress);
            Assert.Equal("9876543210", order.PhoneNumber);

            var payment = await context.Payments.SingleAsync();
            Assert.Equal("Success", payment.PaymentStatus);
            Assert.NotNull(payment.TransactionId);
        }
    }

    [Fact]
    public async Task CreateOrder_WhenPaymentFails_RestoresStockAndCart()
    {
        var (database, controller, _) =
            await CreateTestSetup(paymentSuccess: false);

        using (database)
        {
            var result = await controller.CreateOrder(1, CreateRequest("UPI"));

            Assert.IsType<BadRequestObjectResult>(result);

            var context = database.Context;

            Assert.Equal(0, await context.Orders.CountAsync());
            Assert.Equal(0, await context.OrderItems.CountAsync());
            Assert.Equal(0, await context.Payments.CountAsync());
            Assert.Equal(1, await context.CartItems.CountAsync());

            var inventory = await context.Inventory
                .AsNoTracking()
                .SingleAsync();

            Assert.Equal(10, inventory.Quantity);
        }
    }

    [Fact]
    public async Task CreateOrder_WhenCashOnDelivery_CreatesPendingPaymentWithoutSimulation()
    {
        var (database, controller, paymentSimulator) =
            await CreateTestSetup(paymentSuccess: false);

        using (database)
        {
            var result = await controller.CreateOrder(
                1,
                CreateRequest("CashOnDelivery"));

            Assert.IsType<CreatedAtActionResult>(result);

            var context = database.Context;
            var order = await context.Orders.SingleAsync();
            var payment = await context.Payments.SingleAsync();

            Assert.Equal("Confirmed", order.OrderStatus);
            Assert.Equal("CashOnDelivery", payment.PaymentMethod);
            Assert.Equal("Pending", payment.PaymentStatus);
            Assert.Null(payment.TransactionId);

            paymentSimulator.Verify(
                p => p.ProcessPaymentAsync(
                    It.IsAny<decimal>(),
                    It.IsAny<string>()),
                Times.Never);
        }
    }
}
