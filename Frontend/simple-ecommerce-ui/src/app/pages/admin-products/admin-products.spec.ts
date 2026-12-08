import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AdminProducts } from './admin-products';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';

describe('AdminProducts', () => {
  let component: AdminProducts;
  let fixture: ComponentFixture<AdminProducts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminProducts],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: {
            getProducts: () => of([]),
            addProduct: () => of({}),
            updateProduct: () => of(void 0),
            deleteProduct: () => of(void 0)
          }
        },
        {
          provide: CategoryService,
          useValue: {
            getCategories: () => of([])
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminProducts);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
