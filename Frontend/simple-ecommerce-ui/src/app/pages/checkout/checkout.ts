import { Component } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { OrdersApiService, CreateOrderRequest } from '../../services/orders-api';
import { Cart } from '../../services/cart';

function noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '');
  return value.trim().length > 0 ? null : { whitespace: true };
}

@Component({
  selector: 'app-checkout',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {
  isLoading = false;
  errorMessage = '';

  checkoutForm = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100), noWhitespaceValidator]
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(150)]
    }),
    addressLines: new FormArray([
      new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, noWhitespaceValidator]
      })
    ]),
    phoneNumber: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/^(\+91[\-\s]?)?[6-9]\d{9}$/)
      ]
    }),
    paymentMethod: new FormControl('UPI', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  constructor(
    private ordersApi: OrdersApiService,
    private cartService: Cart,
    private router: Router
  ) {}

  get addressLines(): FormArray<FormControl<string>> {
    return this.checkoutForm.controls.addressLines;
  }

  addAddressLine(): void {
    this.addressLines.push(
      new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, noWhitespaceValidator]
      })
    );
  }

  removeAddressLine(index: number): void {
    if (this.addressLines.length > 1) {
      this.addressLines.removeAt(index);
    }
  }

  placeOrder(): void {
    this.errorMessage = '';

    if (this.cartService.getCartItems().length === 0) {
      this.errorMessage = 'Your cart is empty.';
      return;
    }

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      this.errorMessage = 'Please correct the form errors before placing your order.';
      return;
    }

    const formValue = this.checkoutForm.getRawValue();

    const request: CreateOrderRequest = {
      fullName: formValue.fullName.trim(),
      email: formValue.email.trim(),
      deliveryAddress: formValue.addressLines
        .map(line => line.trim())
        .join(', '),
      phoneNumber: formValue.phoneNumber.trim(),
      paymentMethod: formValue.paymentMethod
    };

    this.isLoading = true;

    this.ordersApi.placeOrder(request).subscribe({
      next: () => {
        this.cartService.clearCart();
        this.isLoading = false;
        this.router.navigate(['/orders']);
      },
      error: error => {
        this.isLoading = false;
        this.errorMessage = typeof error.error === 'string'
          ? error.error
          : error.error?.title ?? 'Unable to place your order. Please try again.';
      }
    });
  }
}
