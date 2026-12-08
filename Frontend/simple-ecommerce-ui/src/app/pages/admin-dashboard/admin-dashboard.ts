import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';
import { OrdersApiService } from '../../services/orders-api';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {
  totalProducts = 0;
  totalCategories = 0;
  totalOrders = 0;

  recentOrders: any[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private ordersService: OrdersApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  loadDashboardData(): void {
    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      products: this.productService.getProducts(),
      categories: this.categoryService.getCategories(),
      orders: this.ordersService.getAllOrders()
    }).pipe(
      catchError((error) => {
        console.error('Dashboard loading error:', error);
        this.errorMessage = 'Dashboard data load panna mudiyala. Please refresh.';
        return of(null);
      })
    ).subscribe((data) => {
      if (data) {
        this.totalProducts = data.products.length;
        this.totalCategories = data.categories.length;
        this.totalOrders = data.orders.length;

        this.recentOrders = [...data.orders]
          .sort((a, b) =>
            new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
          )
          .slice(0, 5);
      }

      this.loading = false;
    });
  }
}

