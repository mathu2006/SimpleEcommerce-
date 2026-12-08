import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class OrdersApiService {

  private readonly apiUrl = 'http://localhost:5066/api/Orders';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  placeOrder(): Observable<any> {
    const userId = this.authService.getUserId();
    const token = this.authService.getToken();

    if (!userId || !token) {
      throw new Error('Please login before placing an order.');
    }

    return this.http.post(
      `${this.apiUrl}?userId=${userId}`,
      {},
      { headers: this.getHeaders() }
    );
  }

  getMyOrders(): Observable<any[]> {
    const userId = this.authService.getUserId();

    if (!userId || !this.authService.getToken()) {
      throw new Error('Please login to view your orders.');
    }

    return this.http.get<any[]>(
      `${this.apiUrl}/${userId}`,
      { headers: this.getHeaders() }
    );
  }

  getAllOrders(): Observable<any[]> {
    if (this.authService.getUserRole() !== 'Admin') {
      throw new Error('Only Admin can view all customer orders.');
    }

    return this.http.get<any[]>(
      `${this.apiUrl}/admin/all`,
      { headers: this.getHeaders() }
    );
  }
}
