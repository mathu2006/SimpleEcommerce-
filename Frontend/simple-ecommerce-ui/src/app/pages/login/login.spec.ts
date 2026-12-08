import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { Login } from './login';
import { AuthService } from '../../services/auth';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let authService: { login: ReturnType<typeof vi.fn> };
  let router: Router;
  let navigateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    authService = {
      login: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate');

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to admin dashboard after admin login', () => {
    authService.login.mockReturnValue(of({
      message: 'Login successful',
      token: 'admin-token',
      userId: 1,
      fullName: 'Admin User',
      email: 'admin@gmail.com',
      role: 'Admin'
    }));

    component.email = 'admin@gmail.com';
    component.password = 'Admin@123';
    component.login();

    expect(authService.login).toHaveBeenCalledWith({
      email: 'admin@gmail.com',
      password: 'Admin@123'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/admin']);
  });

  it('should navigate to products after customer login', () => {
    authService.login.mockReturnValue(of({
      message: 'Login successful',
      token: 'customer-token',
      userId: 2,
      fullName: 'Customer User',
      email: 'customer@gmail.com',
      role: 'Customer'
    }));

    component.email = 'customer@gmail.com';
    component.password = 'Customer@123';
    component.login();

    expect(navigateSpy).toHaveBeenCalledWith(['/products']);
  });

  it('should display error message when login fails', () => {
    authService.login.mockReturnValue(
      throwError(() => ({ error: 'Invalid email or password' }))
    );

    component.email = 'wrong@gmail.com';
    component.password = 'Wrong@123';
    component.login();

    expect(component.errorMessage).toBe('Invalid email or password');
  });

  it('should clear previous error message when login starts', () => {
    authService.login.mockReturnValue(of({
      message: 'Login successful',
      token: 'test-token',
      userId: 1,
      fullName: 'Test User',
      email: 'test@gmail.com',
      role: 'Customer'
    }));

    component.errorMessage = 'Previous error';
    component.login();

    expect(component.errorMessage).toBe('');
  });
});
