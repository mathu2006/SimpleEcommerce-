import { Injectable } from '@angular/core';

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  icon: string;
  imageUrl?: string;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class Cart {

  private readonly storageKey = 'simple_store_cart';

  private items: CartItem[] = this.loadCart();

  private loadCart(): CartItem[] {
    const savedCart = localStorage.getItem(this.storageKey);
    return savedCart ? JSON.parse(savedCart) as CartItem[] : [];
  }

  getCartItems(): CartItem[] {
    return [...this.items];
  }

  addToCart(product: Omit<CartItem, 'quantity'>): void {
    const existingItem = this.items.find(
      item => item.productId === product.productId
    );

    if (existingItem) {
      existingItem.quantity++;
    } else {
      this.items.push({ ...product, quantity: 1 });
    }

    this.saveCart();
  }

  updateQuantity(productId: number, quantity: number): void {
    const item = this.items.find(
      item => item.productId === productId
    );

    if (item && quantity > 0) {
      item.quantity = quantity;
      this.saveCart();
    }
  }

  removeFromCart(productId: number): void {
    this.items = this.items.filter(
      item => item.productId !== productId
    );

    this.saveCart();
  }

  getTotal(): number {
    return this.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  clearCart(): void {
    this.items = [];
    this.saveCart();
  }

  private saveCart(): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(this.items)
    );
  }
}


