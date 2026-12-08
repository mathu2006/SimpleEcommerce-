import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { OrdersApiService } from '../../services/orders-api';
import { Cart } from '../../services/cart';

@Component({
  selector: 'app-checkout',
  imports: [RouterLink, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {
  isLoading = false;
  errorMessage = '';

  constructor(
    private ordersApi: OrdersApiService,
    private cartService: Cart,
    private router: Router
  ) {}

  placeOrder(): void {
    this.errorMessage = '';

    if (this.cartService.getCartItems().length === 0) {
      this.errorMessage = 'Your cart is empty.';
      return;
    }

    this.isLoading = true;

    this.ordersApi.placeOrder().subscribe({
      next: () => {
        this.cartService.clearCart();
        this.isLoading = false;
        this.router.navigate(['/orders']);
      },
      error: error => {
        this.isLoading = false;
        this.errorMessage = typeof error.error === 'string'
          ? error.error
          : 'Unable to place your order. Please try again.';
      }
    });
  }
}
