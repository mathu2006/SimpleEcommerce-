import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { Products } from './products';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';
import { AuthService } from '../../services/auth';
import { Cart } from '../../services/cart';
import { CartApiService } from '../../services/cart-api';

describe('Products', () => {
  let component: Products;
  let fixture: ComponentFixture<Products>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Products],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: {
            getProducts: () => of([]),
            searchProducts: () => of({
              items: [],
              totalRecords: 0,
              pageNumber: 1,
              pageSize: 10,
              totalPages: 0
            }),
            addProduct: () => of({}),
            updateProduct: () => of(void 0),
            deleteProduct: () => of(void 0),
            uploadProductImage: () => of({ imageUrl: '/uploads/test.png' })
          }
        },
        {
          provide: CategoryService,
          useValue: {
            getCategories: () => of([])
          }
        },
        {
          provide: AuthService,
          useValue: {
            getUserRole: () => 'Customer',
            getToken: () => 'test-token',
            getUserId: () => 1
          }
        },
        {
          provide: Cart,
          useValue: {
            getCartItems: () => []
          }
        },
        {
          provide: CartApiService,
          useValue: {
            addToCart: () => of({})
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Products);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
