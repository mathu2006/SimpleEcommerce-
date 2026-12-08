import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrdersApiService } from '../../services/orders-api';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.css'
})
export class AdminOrders implements OnInit {
  orders: any[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private ordersApi: OrdersApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.ordersApi.getAllOrders().subscribe({
      next: (data) => {
        console.log('Admin orders received:', data);
        this.orders = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Failed to load orders:', error);
        this.errorMessage = 'Orders load panna mudiyala. Please try again.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
