import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface InventoryItem {
  inventoryId?: number;
  productId: number;
  productName: string;
  categoryName?: string;
  quantity: number;
  lastUpdated: string;
  stockStatus?: string;
}

export interface StockAdjustmentRequest {
  quantityChange: number;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryApiService {
  private readonly apiUrl = 'http://localhost:5066/api/Inventory';

  constructor(private http: HttpClient) {}

  getInventory(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(this.apiUrl);
  }

  getLowStock(threshold = 5): Observable<InventoryItem[]> {
    const params = new HttpParams().set('threshold', threshold);
    return this.http.get<InventoryItem[]>(`${this.apiUrl}/low-stock`, { params });
  }

  adjustStock(productId: number, request: StockAdjustmentRequest): Observable<InventoryItem> {
    return this.http.put<InventoryItem>(
      `${this.apiUrl}/${productId}/adjust`,
      request
    );
  }
}
