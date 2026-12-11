import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DashboardSummary {
  totalProducts: number;
  totalStockUnits: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  confirmedOrders: number;
  successfulRevenue: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardApiService {
  private readonly apiUrl = 'http://localhost:5066/api/Dashboard';

  constructor(private http: HttpClient) {}

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.apiUrl}/summary`);
  }
}
