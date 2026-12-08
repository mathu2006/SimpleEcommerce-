import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { OrdersApiService } from '../../services/orders-api';

@Component({
  selector: 'app-orders',
  imports: [RouterLink, DatePipe],
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders implements OnInit {
  orders: any[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(
    private ordersApi: OrdersApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.ordersApi.getMyOrders().subscribe({
      next: (data) => {
        console.log('Orders received:', data);
        this.orders = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Orders API error:', error);
        this.errorMessage = 'Unable to load your orders. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
