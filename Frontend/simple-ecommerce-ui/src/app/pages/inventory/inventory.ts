import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  InventoryApiService,
  InventoryItem
} from '../../services/inventory-api';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css'
})
export class Inventory implements OnInit {
  inventory = signal<InventoryItem[]>([]);
  loading = signal(false);
  saving = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  selectedProduct = signal<InventoryItem | null>(null);
  quantityChange = signal(1);

  totalStockUnits = computed(
    () => this.inventory().reduce((total, item) => total + item.quantity, 0)
  );

  lowStockItems = computed(
    () => this.inventory().filter(item => item.quantity > 0 && item.quantity <= 5)
  );

  outOfStockItems = computed(
    () => this.inventory().filter(item => item.quantity === 0)
  );

  constructor(private inventoryService: InventoryApiService) {}

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.inventoryService.getInventory().subscribe({
      next: (items) => {
        this.inventory.set(items);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Inventory loading error:', error);
        this.errorMessage.set('Inventory load panna mudiyala. Please refresh.');
        this.loading.set(false);
      }
    });
  }

  selectProduct(item: InventoryItem): void {
    this.selectedProduct.set(item);
    this.quantityChange.set(1);
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  closeAdjustment(): void {
    this.selectedProduct.set(null);
    this.quantityChange.set(1);
  }

  updateQuantityChange(value: number): void {
    this.quantityChange.set(value);
  }

  adjustStock(direction: 'increase' | 'decrease'): void {
    const product = this.selectedProduct();
    const amount = this.quantityChange();

    if (!product) return;

    if (!Number.isInteger(amount) || amount <= 0) {
      this.errorMessage.set('Quantity must be a positive whole number.');
      return;
    }

    const change = direction === 'increase' ? amount : -amount;

    if (product.quantity + change < 0) {
      this.errorMessage.set('Stock quantity cannot become negative.');
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.inventoryService.adjustStock(product.productId, {
      quantityChange: change
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.successMessage.set('Stock updated successfully.');
        this.selectedProduct.set(null);
        this.quantityChange.set(1);
        this.loadInventory();
      },
      error: (error) => {
        console.error('Stock adjustment error:', error);
        this.errorMessage.set(
          error.error || 'Stock update failed. Please try again.'
        );
        this.saving.set(false);
      }
    });
  }

  getStockStatus(quantity: number): string {
    if (quantity === 0) return 'Out of Stock';
    if (quantity <= 5) return 'Low Stock';
    return 'In Stock';
  }
}
