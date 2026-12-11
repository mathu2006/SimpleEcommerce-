import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AdminDashboard } from './admin-dashboard';
import { CategoryService } from '../../services/category';
import { OrdersApiService } from '../../services/orders-api';
import { AuthService } from '../../services/auth';
import { DashboardApiService } from '../../services/dashboard-api';

describe('AdminDashboard', () => {
  let component: AdminDashboard;
  let fixture: ComponentFixture<AdminDashboard>;

  const mockSummary = {
    totalProducts: 3,
    totalStockUnits: 13,
    lowStockProducts: 1,
    outOfStockProducts: 1,
    totalOrders: 2,
    confirmedOrders: 1,
    successfulRevenue: 50000
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminDashboard],
      providers: [
        provideRouter([]),
        {
          provide: DashboardApiService,
          useValue: { getSummary: () => of(mockSummary) }
        },
        {
          provide: CategoryService,
          useValue: { getCategories: () => of([]) }
        },
        {
          provide: OrdersApiService,
          useValue: { getAllOrders: () => of([]) }
        },
        {
          provide: AuthService,
          useValue: { logout: () => {} }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load dashboard summary into signals', () => {
    expect(component.summary()).toEqual(mockSummary);
    expect(component.totalCategories()).toBe(0);
    expect(component.loading()).toBe(false);
  });

  it('should calculate total stock alerts using computed signal', () => {
    expect(component.stockAlerts()).toBe(2);
  });

  it('should display dashboard summary values', () => {
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('TOTAL STOCK UNITS');
    expect(text).toContain('LOW STOCK');
    expect(text).toContain('OUT OF STOCK');
    expect(text).toContain('SUCCESSFUL REVENUE');
    expect(text).toContain('CONFIRMED ORDERS');
  });
});
