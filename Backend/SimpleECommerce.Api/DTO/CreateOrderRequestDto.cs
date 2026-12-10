using System.ComponentModel.DataAnnotations;

namespace SimpleECommerce.Api.DTO;

public class CreateOrderRequestDto
{
    [Required]
    [StringLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [StringLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [StringLength(500, MinimumLength = 10)]
    public string DeliveryAddress { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^(\+91[\-\s]?)?[6-9]\d{9}$",
        ErrorMessage = "Enter a valid Indian phone number.")]
    public string PhoneNumber { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(UPI|Card|CashOnDelivery)$",
        ErrorMessage = "Choose a valid payment method.")]
    public string PaymentMethod { get; set; } = string.Empty;
}
