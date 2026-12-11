import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { CategoryService } from '../../services/category';
import { OrdersApiService } from '../../services/orders-api';
import { AuthService } from '../../services/auth';
import { DashboardApiService, DashboardSummary } from '../../services/dashboard-api';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {
  summary = signal<DashboardSummary>({
    totalProducts: 0,
    totalStockUnits: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
    totalOrders: 0,
    confirmedOrders: 0,
    successfulRevenue: 0
  });

  totalCategories = signal(0);
  recentOrders = signal<any[]>([]);
  loading = signal(true);
  errorMessage = signal('');

  stockAlerts = computed(
    () => this.summary().lowStockProducts + this.summary().outOfStockProducts
  );

  constructor(
    private dashboardService: DashboardApiService,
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
    this.loading.set(true);
    this.errorMessage.set('');

    forkJoin({
      summary: this.dashboardService.getSummary(),
      categories: this.categoryService.getCategories(),
      orders: this.ordersService.getAllOrders()
    }).pipe(
      catchError((error) => {
        console.error('Dashboard loading error:', error);
        this.errorMessage.set('Dashboard data load panna mudiyala. Please refresh.');
        return of(null);
      })
    ).subscribe((data) => {
      if (data) {
        this.summary.set(data.summary);
        this.totalCategories.set(data.categories.length);

        this.recentOrders.set(
          [...data.orders]
            .sort((a, b) =>
              new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
            )
            .slice(0, 5)
        );
      }

      this.loading.set(false);
    });
  }
}
