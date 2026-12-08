import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart as CartService, CartItem } from '../../services/cart';

@Component({
  imports: [RouterLink],
  selector: 'app-cart',
  styleUrl: './cart.css',
  templateUrl: './cart.html',
})
export class Cart implements OnInit {

  cartItems: CartItem[] = [];

  constructor(private cartService: CartService) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.cartItems = this.cartService.getCartItems();
  }

  increaseQuantity(item: CartItem): void {
    this.cartService.updateQuantity(
      item.productId,
      item.quantity + 1
    );
    this.loadCart();
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      this.cartService.updateQuantity(
        item.productId,
        item.quantity - 1
      );
      this.loadCart();
    }
  }

  removeItem(item: CartItem): void {
    this.cartService.removeFromCart(item.productId);
    this.loadCart();
  }

  get totalAmount(): number {
    return this.cartService.getTotal();
  }
}
