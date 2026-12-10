import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { Checkout } from './checkout';
import { OrdersApiService } from '../../services/orders-api';
import { Cart } from '../../services/cart';
import { vi } from 'vitest';

describe('Checkout', () => {
  let component: Checkout;
  let fixture: ComponentFixture<Checkout>;
  let ordersApi: { placeOrder: ReturnType<typeof vi.fn> };
  let cartService: {
    getCartItems: ReturnType<typeof vi.fn>;
    clearCart: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    ordersApi = {
      placeOrder: vi.fn().mockReturnValue(of({}))
    };

    cartService = {
      getCartItems: vi.fn().mockReturnValue([{ productId: 1, quantity: 2 }]),
      clearCart: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Checkout],
      providers: [
        provideRouter([]),
        { provide: OrdersApiService, useValue: ordersApi },
        { provide: Cart, useValue: cartService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Checkout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the checkout component', () => {
    expect(component).toBeTruthy();
  });

  it('should prevent submission when the form is invalid', () => {
    component.placeOrder();

    expect(component.checkoutForm.invalid).toBe(true);
    expect(ordersApi.placeOrder).not.toHaveBeenCalled();
    expect(component.errorMessage).toContain('correct the form errors');
  });

  it('should add and remove address lines', () => {
    expect(component.addressLines.length).toBe(1);

    component.addAddressLine();
    expect(component.addressLines.length).toBe(2);

    component.removeAddressLine(1);
    expect(component.addressLines.length).toBe(1);
  });

  it('should submit valid delivery details and clear the cart', () => {
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    component.addAddressLine();

    component.checkoutForm.setValue({
      fullName: 'Test Customer',
      email: 'test@example.com',
      addressLines: ['12, Test Street', 'Chennai'],
      phoneNumber: '9876543210',
      paymentMethod: 'UPI'
    });

    component.placeOrder();

    expect(ordersApi.placeOrder).toHaveBeenCalledWith({
      fullName: 'Test Customer',
      email: 'test@example.com',
      deliveryAddress: '12, Test Street, Chennai',
      phoneNumber: '9876543210',
      paymentMethod: 'UPI'
    });

    expect(cartService.clearCart).toHaveBeenCalled();
  });
});
