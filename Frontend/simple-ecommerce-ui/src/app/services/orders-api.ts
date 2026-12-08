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

  placeOrder(): Observable<any> {
    const userId = this.authService.getUserId();
    const token = this.authService.getToken();

    if (!userId || !token) {
      throw new Error('Please login before placing an order.');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.post(
      `${this.apiUrl}?userId=${userId}`,
      {},
      { headers }
    );
  }

  getMyOrders(): Observable<any[]> {
    const userId = this.authService.getUserId();
    const token = this.authService.getToken();

    if (!userId || !token) {
      throw new Error('Please login to view your orders.');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.get<any[]>(
      `${this.apiUrl}/${userId}`,
      { headers }
    );
  }
}
