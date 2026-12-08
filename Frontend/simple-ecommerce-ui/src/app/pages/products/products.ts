import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart } from '../../services/cart';
import { ProductService } from '../../services/product';
import { CartApiService } from '../../services/cart-api';
import { Product } from '../../models/product';

@Component({
  imports: [RouterLink],
  selector: 'app-products',
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products implements OnInit {

  searchTerm = '';
  products: Product[] = [];
  errorMessage = '';
  isLoading = false;

  constructor(
    private cartService: Cart,
    private productService: ProductService,
    private cartApiService: CartApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Products API error:', error);
        this.errorMessage = 'Unable to load products. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredProducts(): Product[] {
    return this.products.filter(product =>
      product.productName.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  get cartCount(): number {
    return this.cartService.getCartItems().reduce(
      (total, item) => total + item.quantity,
      0
    );
  }

  searchProducts(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
  }

  addToCart(product: Product): void {
    this.cartApiService.addToCart(product.productId, 1).subscribe({
      next: () => {
        this.cartService.addToCart({
          productId: product.productId,
          name: product.productName,
          price: product.price,
          icon: '&#128230;',
          imageUrl: product.imageUrl
        });

        alert('Product added to cart successfully!');
      },
      error: (error) => {
        alert(error.error || 'Unable to add product to cart.');
      }
    });
  }
}

