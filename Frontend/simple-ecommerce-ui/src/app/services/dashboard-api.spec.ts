import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { DashboardApiService } from './dashboard-api';

describe('DashboardApiService', () => {
  let service: DashboardApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DashboardApiService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(DashboardApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch dashboard summary', () => {
    const summary = {
      totalProducts: 3,
      totalStockUnits: 13,
      lowStockProducts: 1,
      outOfStockProducts: 1,
      totalOrders: 2,
      confirmedOrders: 1,
      successfulRevenue: 50000
    };

    service.getSummary().subscribe(result => {
      expect(result).toEqual(summary);
    });

    const request = httpMock.expectOne(
      'http://localhost:5066/api/Dashboard/summary'
    );

    expect(request.request.method).toBe('GET');
    request.flush(summary);
  });
});
