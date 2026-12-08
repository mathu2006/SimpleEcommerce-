import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { AuthService } from './auth';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should register a new user', () => {
    const request = {
      fullName: 'Test User',
      email: 'test@gmail.com',
      password: 'Test@12345'
    };

    service.register(request).subscribe(response => {
      expect(response).toBe('Registration successful');
    });

    const req = httpMock.expectOne(
      'http://localhost:5066/api/Auth/register'
    );

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);

    req.flush('Registration successful');
  });

  it('should login and store user details in localStorage', () => {
    const loginRequest = {
      email: 'admin@gmail.com',
      password: 'Admin@123'
    };

    const loginResponse = {
      message: 'Login successful',
      token: 'test-jwt-token',
      userId: 1,
      fullName: 'Admin User',
      email: 'admin@gmail.com',
      role: 'Admin'
    };

    service.login(loginRequest).subscribe(response => {
      expect(response).toEqual(loginResponse);
    });

    const req = httpMock.expectOne(
      'http://localhost:5066/api/Auth/login'
    );

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(loginRequest);

    req.flush(loginResponse);

    expect(localStorage.getItem('access_token'))
      .toBe('test-jwt-token');
    expect(localStorage.getItem('userId')).toBe('1');
    expect(localStorage.getItem('fullName')).toBe('Admin User');
    expect(localStorage.getItem('userRole')).toBe('Admin');
  });

  it('should return stored JWT token', () => {
    localStorage.setItem('access_token', 'test-token');

    expect(service.getToken()).toBe('test-token');
  });

  it('should return stored user role', () => {
    localStorage.setItem('userRole', 'Customer');

    expect(service.getUserRole()).toBe('Customer');
  });

  it('should return stored user ID as a number', () => {
    localStorage.setItem('userId', '25');

    expect(service.getUserId()).toBe(25);
  });

  it('should return null when user ID is missing', () => {
    expect(service.getUserId()).toBeNull();
  });

  it('should clear all stored user details on logout', () => {
    localStorage.setItem('access_token', 'test-token');
    localStorage.setItem('userId', '1');
    localStorage.setItem('fullName', 'Test User');
    localStorage.setItem('userRole', 'Customer');

    service.logout();

    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('userId')).toBeNull();
    expect(localStorage.getItem('fullName')).toBeNull();
    expect(localStorage.getItem('userRole')).toBeNull();
  });
});
