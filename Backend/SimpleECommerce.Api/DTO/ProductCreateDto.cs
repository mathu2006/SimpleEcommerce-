using System.ComponentModel.DataAnnotations;

namespace SimpleECommerce.Api.DTO;

public class ProductCreateDto
{
    [Required]
    [StringLength(100)]
    public string ProductName { get; set; } = string.Empty;

    public string? Description { get; set; }

    [Required]
    [Range(typeof(decimal), "0.01", "9999999")]
    public decimal Price { get; set; }

    [Required]
    [Range(1, int.MaxValue)]
    public int CategoryId { get; set; }

    public string? ImageUrl { get; set; }
}