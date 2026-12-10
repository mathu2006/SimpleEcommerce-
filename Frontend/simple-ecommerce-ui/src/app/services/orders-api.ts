import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

export interface CreateOrderRequest {
  fullName: string;
  email: string;
  deliveryAddress: string;
  phoneNumber: string;
  paymentMethod: string;
}

export interface OrderItem {
  orderItemId: number;
  productId: number;
  product?: {
    productName: string;
  };
  quantity: number;
  unitPrice: number;
}

export interface OrderPayment {
  paymentId: number;
  amount: number;
  paymentStatus: string;
  paymentDate: string;
  paymentMethod: string;
}

export interface Order {
  orderId: number;
  userId: number;
  fullName: string;
  email: string;
  deliveryAddress: string;
  phoneNumber: string;
  orderDate: string;
  orderStatus: string;
  totalAmount: number;
  orderItems: OrderItem[];
  payments: OrderPayment[];
}

@Injectable({
  providedIn: 'root'
})
export class OrdersApiService {

  private readonly apiUrl = 'http://localhost:5066/api/Orders';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  placeOrder(request: CreateOrderRequest): Observable<unknown> {
    const userId = this.authService.getUserId();
    const token = this.authService.getToken();

    if (!userId || !token) {
      throw new Error('Please login before placing an order.');
    }

    return this.http.post(
      `${this.apiUrl}?userId=${userId}`,
      request
    );
  }

  getMyOrders(): Observable<Order[]> {
    const userId = this.authService.getUserId();

    if (!userId || !this.authService.getToken()) {
      throw new Error('Please login to view your orders.');
    }

    return this.http.get<Order[]>(`${this.apiUrl}/${userId}`);
  }

  getAllOrders(): Observable<Order[]> {
    if (this.authService.getUserRole() !== 'Admin') {
      throw new Error('Only Admin can view all customer orders.');
    }

    return this.http.get<Order[]>(`${this.apiUrl}/admin/all`);
  }
}
