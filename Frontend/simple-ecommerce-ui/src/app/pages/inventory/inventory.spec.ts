import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Inventory } from './inventory';
import { InventoryApiService, InventoryItem } from '../../services/inventory-api';

describe('Inventory', () => {
  let component: Inventory;
  let fixture: ComponentFixture<Inventory>;

  const mockInventory: InventoryItem[] = [
    {
      productId: 1,
      productName: 'Laptop',
      categoryName: 'Electronics',
      quantity: 10,
      lastUpdated: '2026-12-11T10:00:00'
    },
    {
      productId: 2,
      productName: 'Mouse',
      categoryName: 'Electronics',
      quantity: 3,
      lastUpdated: '2026-12-11T10:00:00'
    },
    {
      productId: 3,
      productName: 'Keyboard',
      categoryName: 'Electronics',
      quantity: 0,
      lastUpdated: '2026-12-11T10:00:00'
    }
  ];

  let inventoryService: {
    getInventory: ReturnType<typeof vi.fn>;
    adjustStock: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    inventoryService = {
      getInventory: vi.fn().mockReturnValue(of(mockInventory)),
      adjustStock: vi.fn().mockReturnValue(of({
        ...mockInventory[0],
        quantity: 15
      }))
    };

    await TestBed.configureTestingModule({
      imports: [Inventory],
      providers: [
        provideRouter([]),
        {
          provide: InventoryApiService,
          useValue: inventoryService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Inventory);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load inventory records', () => {
    expect(component.inventory()).toEqual(mockInventory);
    expect(component.loading()).toBe(false);
  });

  it('should calculate total stock units', () => {
    expect(component.totalStockUnits()).toBe(13);
  });

  it('should calculate low stock and out of stock products', () => {
    expect(component.lowStockItems().length).toBe(1);
    expect(component.outOfStockItems().length).toBe(1);
  });

  it('should select a product for stock adjustment', () => {
    component.selectProduct(mockInventory[0]);

    expect(component.selectedProduct()).toEqual(mockInventory[0]);
    expect(component.quantityChange()).toBe(1);
  });

  it('should increase product stock', () => {
    component.selectProduct(mockInventory[0]);
    component.updateQuantityChange(5);

    component.adjustStock('increase');

    expect(inventoryService.adjustStock).toHaveBeenCalledWith(
      1,
      { quantityChange: 5 }
    );
  });

  it('should decrease product stock', () => {
    component.selectProduct(mockInventory[0]);
    component.updateQuantityChange(3);

    component.adjustStock('decrease');

    expect(inventoryService.adjustStock).toHaveBeenCalledWith(
      1,
      { quantityChange: -3 }
    );
  });

  it('should reject invalid quantity', () => {
    component.selectProduct(mockInventory[0]);
    component.updateQuantityChange(0);

    component.adjustStock('increase');

    expect(inventoryService.adjustStock).not.toHaveBeenCalled();
    expect(component.errorMessage()).toContain('positive whole number');
  });

  it('should prevent stock from becoming negative', () => {
    component.selectProduct(mockInventory[1]);
    component.updateQuantityChange(5);

    component.adjustStock('decrease');

    expect(inventoryService.adjustStock).not.toHaveBeenCalled();
    expect(component.errorMessage()).toContain('cannot become negative');
  });

  it('should handle inventory loading errors', () => {
    inventoryService.getInventory.mockReturnValue(
      throwError(() => new Error('API error'))
    );

    component.loadInventory();

    expect(component.errorMessage()).toContain('Inventory load panna mudiyala');
    expect(component.loading()).toBe(false);
  });

  it('should display inventory records', () => {
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Laptop');
    expect(text).toContain('Mouse');
    expect(text).toContain('Keyboard');
    expect(text).toContain('Adjust Stock');
  });
});
