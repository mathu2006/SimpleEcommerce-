using System.ComponentModel.DataAnnotations;

namespace SimpleECommerce.Api.DTO;

public class CategoryUpdateDto
{
    [Required]
    [StringLength(100)]
    public string CategoryName { get; set; } = string.Empty;

    public string? Description { get; set; }
}