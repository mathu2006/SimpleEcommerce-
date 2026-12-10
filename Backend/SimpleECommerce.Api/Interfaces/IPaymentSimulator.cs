namespace SimpleECommerce.Api.Interfaces;

public interface IPaymentSimulator
{
    Task<bool> ProcessPaymentAsync(
        decimal amount,
        string paymentMethod);
}
