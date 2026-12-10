using SimpleECommerce.Api.Interfaces;

namespace SimpleECommerce.Api.Services;

public class PaymentSimulator : IPaymentSimulator
{
    public Task<bool> ProcessPaymentAsync(
        decimal amount,
        string paymentMethod)
    {
        var isValidAmount = amount > 0;

        var isSupportedMethod = paymentMethod is
            "UPI" or "Card" or "CashOnDelivery";

        return Task.FromResult(
            isValidAmount && isSupportedMethod);
    }
}
