import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AdminDashboard } from './admin-dashboard';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';
import { OrdersApiService } from '../../services/orders-api';
import { AuthService } from '../../services/auth';

describe('AdminDashboard', () => {
  let component: AdminDashboard;
  let fixture: ComponentFixture<AdminDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminDashboard],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: { getProducts: () => of([]) }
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
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
