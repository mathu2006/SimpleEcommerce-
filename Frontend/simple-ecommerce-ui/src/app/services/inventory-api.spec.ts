import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { InventoryApiService } from './inventory-api';

describe('InventoryApiService', () => {
  let service: InventoryApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        InventoryApiService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(InventoryApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch all inventory records', () => {
    const inventory = [
      {
        productId: 1,
        productName: 'Laptop',
        categoryName: 'Electronics',
        quantity: 10,
        lastUpdated: '2026-12-11T10:00:00'
      }
    ];

    service.getInventory().subscribe(result => {
      expect(result).toEqual(inventory);
    });

    const request = httpMock.expectOne(
      'http://localhost:5066/api/Inventory'
    );

    expect(request.request.method).toBe('GET');
    request.flush(inventory);
  });

  it('should fetch low stock using the given threshold', () => {
    service.getLowStock(5).subscribe(result => {
      expect(result.length).toBe(1);
      expect(result[0].stockStatus).toBe('Low Stock');
    });

    const request = httpMock.expectOne(
      'http://localhost:5066/api/Inventory/low-stock?threshold=5'
    );

    expect(request.request.method).toBe('GET');
    request.flush([
      {
        productId: 2,
        productName: 'Mouse',
        quantity: 3,
        lastUpdated: '2026-12-11T10:00:00',
        stockStatus: 'Low Stock'
      }
    ]);
  });

  it('should adjust product stock', () => {
    const response = {
      productId: 1,
      productName: 'Laptop',
      quantity: 15,
      lastUpdated: '2026-12-11T10:00:00'
    };

    service.adjustStock(1, { quantityChange: 5 }).subscribe(result => {
      expect(result).toEqual(response);
    });

    const request = httpMock.expectOne(
      'http://localhost:5066/api/Inventory/1/adjust'
    );

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ quantityChange: 5 });
    request.flush(response);
  });
});
