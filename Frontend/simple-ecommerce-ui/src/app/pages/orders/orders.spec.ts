import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Orders } from './orders';
import { OrdersApiService, Order } from '../../services/orders-api';

describe('Orders', () => {
  let component: Orders;
  let fixture: ComponentFixture<Orders>;
  let ordersApi: { getMyOrders: ReturnType<typeof vi.fn> };

  const mockOrders: Order[] = [
    {
      orderId: 1,
      userId: 2,
      fullName: 'Test Customer',
      email: 'test@example.com',
      deliveryAddress: '12 Test Street, Chennai',
      phoneNumber: '9876543210',
      orderDate: '2026-12-10T10:00:00',
      orderStatus: 'Confirmed',
      totalAmount: 200,
      orderItems: [
        {
          orderItemId: 1,
          productId: 1,
          product: { productName: 'Test Product' },
          quantity: 2,
          unitPrice: 100
        }
      ],
      payments: [
        {
          paymentId: 1,
          amount: 200,
          paymentStatus: 'Success',
          paymentDate: '2026-12-10T10:00:00',
          paymentMethod: 'UPI'
        }
      ]
    }
  ];

  beforeEach(async () => {
    ordersApi = {
      getMyOrders: vi.fn().mockReturnValue(of([]))
    };

    await TestBed.configureTestingModule({
      imports: [Orders],
      providers: [
        provideRouter([]),
        { provide: OrdersApiService, useValue: ordersApi }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Orders);
    component = fixture.componentInstance;
  });

  it('should create the orders component', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should load and display customer orders', () => {
    ordersApi.getMyOrders.mockReturnValue(of(mockOrders));

    fixture.detectChanges();

    expect(component.orders.length).toBe(1);
    expect(component.orders[0].orderStatus).toBe('Confirmed');

    const pageText = fixture.nativeElement.textContent;
    expect(pageText).toContain('Order #1');
    expect(pageText).toContain('Test Customer');
    expect(pageText).toContain('Test Product');
    expect(pageText).toContain('UPI');
  });

  it('should display an empty message when no orders exist', () => {
    ordersApi.getMyOrders.mockReturnValue(of([]));

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No orders found');
  });

  it('should display an error message when orders API fails', () => {
    ordersApi.getMyOrders.mockReturnValue(
      throwError(() => new Error('Server error'))
    );

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    fixture.detectChanges();

    expect(component.errorMessage).toContain('Unable to load your orders');
    expect(fixture.nativeElement.textContent).toContain('Try Again');

    consoleSpy.mockRestore();
  });
});
