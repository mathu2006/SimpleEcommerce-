using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using SimpleECommerce.Api.Controllers;
using SimpleECommerce.Api.Data;
using SimpleECommerce.Api.DTOs;
using SimpleECommerce.Api.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace SimpleECommerce.Tests.Controllers;

public class AuthControllerTests
{
    private const string JwtKey =
        "TestSecretKeyForJwtAuthentication123456789";

    private static (ApplicationDbContext context, AuthController controller)
        CreateController()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        var context = new ApplicationDbContext(options);

        var settings = new Dictionary<string, string?>
        {
            ["Jwt:Key"] = JwtKey,
            ["Jwt:Issuer"] = "TestIssuer",
            ["Jwt:Audience"] = "TestAudience"
        };

        IConfiguration configuration =
            new ConfigurationBuilder()
                .AddInMemoryCollection(settings)
                .Build();

        var controller = new AuthController(context, configuration);

        return (context, controller);
    }

    [Fact]
    public async Task Register_ValidDetails_ReturnsOk()
    {
        var (context, controller) = CreateController();

        var request = new RegisterRequestDto
        {
            FullName = "Test User",
            Email = "test@gmail.com",
            Password = "Test@12345"
        };

        var result = await controller.Register(request);

        Assert.IsType<OkObjectResult>(result);

        var user = await context.Users.FirstOrDefaultAsync();

        Assert.NotNull(user);
        Assert.Equal("test@gmail.com", user.Email);
        Assert.Equal("Customer", user.Role);
    }

    [Fact]
    public async Task Register_DuplicateEmail_ReturnsConflict()
    {
        var (context, controller) = CreateController();

        context.Users.Add(new User
        {
            FullName = "Existing User",
            Email = "test@gmail.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Test@12345")
        });

        await context.SaveChangesAsync();

        var request = new RegisterRequestDto
        {
            FullName = "New User",
            Email = "test@gmail.com",
            Password = "Test@12345"
        };

        var result = await controller.Register(request);

        Assert.IsType<ConflictObjectResult>(result);
    }

    [Fact]
    public async Task Register_EmptyFields_ReturnsBadRequest()
    {
        var (_, controller) = CreateController();

        var request = new RegisterRequestDto
        {
            FullName = "",
            Email = "",
            Password = ""
        };

        var result = await controller.Register(request);

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task Register_ValidDetails_StoresHashedPassword()
    {
        var (context, controller) = CreateController();

        var request = new RegisterRequestDto
        {
            FullName = "Test User",
            Email = "test@gmail.com",
            Password = "Test@12345"
        };

        await controller.Register(request);

        var user = await context.Users.FirstAsync();

        Assert.NotEqual("Test@12345", user.PasswordHash);
        Assert.True(
            BCrypt.Net.BCrypt.Verify("Test@12345", user.PasswordHash));
    }

    [Fact]
    public async Task Login_ValidCredentials_ReturnsOk()
    {
        var (context, controller) = CreateController();

        context.Users.Add(new User
        {
            FullName = "Test User",
            Email = "test@gmail.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Test@12345"),
            Role = "Customer"
        });

        await context.SaveChangesAsync();

        var request = new LoginRequestDto
        {
            Email = "test@gmail.com",
            Password = "Test@12345"
        };

        var result = await controller.Login(request);

        Assert.IsType<OkObjectResult>(result);
    }

    [Fact]
    public async Task Login_WrongPassword_ReturnsUnauthorized()
    {
        var (context, controller) = CreateController();

        context.Users.Add(new User
        {
            FullName = "Test User",
            Email = "test@gmail.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Test@12345")
        });

        await context.SaveChangesAsync();

        var request = new LoginRequestDto
        {
            Email = "test@gmail.com",
            Password = "WrongPassword"
        };

        var result = await controller.Login(request);

        Assert.IsType<UnauthorizedObjectResult>(result);
    }

    [Fact]
    public async Task Login_InvalidEmail_ReturnsUnauthorized()
    {
        var (_, controller) = CreateController();

        var request = new LoginRequestDto
        {
            Email = "unknown@gmail.com",
            Password = "Test@12345"
        };

        var result = await controller.Login(request);

        Assert.IsType<UnauthorizedObjectResult>(result);
    }

    [Theory]
    [InlineData("Customer")]
    [InlineData("Admin")]
    public async Task Login_ValidCredentials_ReturnsJwtWithCorrectRole(
        string role)
    {
        var (context, controller) = CreateController();

        context.Users.Add(new User
        {
            FullName = "Test User",
            Email = "test@gmail.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Test@12345"),
            Role = role
        });

        await context.SaveChangesAsync();

        var request = new LoginRequestDto
        {
            Email = "test@gmail.com",
            Password = "Test@12345"
        };

        var result = await controller.Login(request);

        var okResult = Assert.IsType<OkObjectResult>(result);

        var tokenProperty = okResult.Value!.GetType()
            .GetProperty("token");

        var token = Assert.IsType<string>(
            tokenProperty!.GetValue(okResult.Value));

        var handler = new JwtSecurityTokenHandler();
        var jwtToken = handler.ReadJwtToken(token);

        var roleClaim = jwtToken.Claims.First(
            claim => claim.Type == ClaimTypes.Role);

        Assert.Equal(role, roleClaim.Value);
    }

    private static string CreateTestToken(
        string issuer = "TestIssuer",
        string audience = "TestAudience",
        DateTime? expires = null)
    {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(JwtKey));

        var credentials = new SigningCredentials(
            key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: new[]
            {
                new Claim(ClaimTypes.NameIdentifier, "1"),
                new Claim(ClaimTypes.Role, "Customer")
            },
            expires: expires ?? DateTime.UtcNow.AddMinutes(5),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static TokenValidationParameters CreateValidationParameters(
        string key = JwtKey,
        string issuer = "TestIssuer",
        string audience = "TestAudience")
    {
        return new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key)),
            ValidateIssuer = true,
            ValidIssuer = issuer,
            ValidateAudience = true,
            ValidAudience = audience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    }

    [Fact]
    public void JwtValidation_ValidToken_IsAccepted()
    {
        var token = CreateTestToken();
        var handler = new JwtSecurityTokenHandler();

        var principal = handler.ValidateToken(
            token, CreateValidationParameters(), out _);

        Assert.NotNull(principal);
        Assert.Equal("Customer",
            principal.FindFirst(ClaimTypes.Role)?.Value);
    }

    [Fact]
    public void JwtValidation_InvalidSignature_IsRejected()
    {
        var token = CreateTestToken();
        var wrongKey = "WrongSecretKeyForJwtAuthentication123456789";
        var handler = new JwtSecurityTokenHandler();

        Assert.Throws<SecurityTokenSignatureKeyNotFoundException>(() =>
            handler.ValidateToken(
                token,
                CreateValidationParameters(key: wrongKey),
                out _));
    }

    [Fact]
    public void JwtValidation_WrongIssuer_IsRejected()
    {
        var token = CreateTestToken();
        var handler = new JwtSecurityTokenHandler();

        Assert.Throws<SecurityTokenInvalidIssuerException>(() =>
            handler.ValidateToken(
                token,
                CreateValidationParameters(issuer: "WrongIssuer"),
                out _));
    }

    [Fact]
    public void JwtValidation_WrongAudience_IsRejected()
    {
        var token = CreateTestToken();
        var handler = new JwtSecurityTokenHandler();

        Assert.Throws<SecurityTokenInvalidAudienceException>(() =>
            handler.ValidateToken(
                token,
                CreateValidationParameters(audience: "WrongAudience"),
                out _));
    }

    [Fact]
    public void JwtValidation_ExpiredToken_IsRejected()
    {
        var token = CreateTestToken(
            expires: DateTime.UtcNow.AddMinutes(-5));

        var handler = new JwtSecurityTokenHandler();

        Assert.Throws<SecurityTokenExpiredException>(() =>
            handler.ValidateToken(
                token, CreateValidationParameters(), out _));
    }}


