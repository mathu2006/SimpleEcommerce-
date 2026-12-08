import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class CartApiService {

  private readonly apiUrl = 'http://localhost:5066/api/Cart';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  addToCart(productId: number, quantity: number = 1): Observable<string> {
    const userId = this.authService.getUserId();
    const token = this.authService.getToken();

    if (!userId || !token) {
      throw new Error('Please login before adding products to cart.');
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.post(
      `${this.apiUrl}/${userId}/items?productId=${productId}&quantity=${quantity}`,
      {},
      { headers, responseType: 'text' }
    );
  }
}
