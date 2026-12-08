import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { Register } from './register';
import { AuthService } from '../../services/auth';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let authService: { register: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authService = {
      register: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call registration API with user details', () => {
    authService.register.mockReturnValue(of('Registration successful'));

    component.fullName = 'Test User';
    component.email = 'test@gmail.com';
    component.password = 'Test@12345';
    component.register();

    expect(authService.register).toHaveBeenCalledWith({
      fullName: 'Test User',
      email: 'test@gmail.com',
      password: 'Test@12345'
    });
  });

  it('should display success message after registration', () => {
    authService.register.mockReturnValue(of('Registration successful'));

    component.register();

    expect(component.successMessage)
      .toBe('Registration successful! Please login.');
  });

  it('should clear form fields after successful registration', () => {
    authService.register.mockReturnValue(of('Registration successful'));

    component.fullName = 'Test User';
    component.email = 'test@gmail.com';
    component.password = 'Test@12345';
    component.register();

    expect(component.fullName).toBe('');
    expect(component.email).toBe('');
    expect(component.password).toBe('');
  });

  it('should display error message when registration fails', () => {
    authService.register.mockReturnValue(
      throwError(() => ({ error: 'Email already exists' }))
    );

    component.register();

    expect(component.errorMessage).toBe('Email already exists');
  });

  it('should display fallback error for non-string error response', () => {
    authService.register.mockReturnValue(
      throwError(() => ({ error: { message: 'Server error' } }))
    );

    component.register();

    expect(component.errorMessage)
      .toBe('Registration failed. Please try again.');
  });
});