using System.ComponentModel.DataAnnotations;

namespace SimpleECommerce.Api.DTO;

public class StockAdjustmentDto
{
    [Required]
    [Range(-100000, 100000)]
    public int QuantityChange { get; set; }
}
