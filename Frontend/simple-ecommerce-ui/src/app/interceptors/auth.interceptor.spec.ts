import { TestBed } from '@angular/core/testing';
import {
  provideHttpClient,
  withInterceptors,
  HttpClient
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { AuthService } from '../services/auth';
import { authInterceptor } from './auth.interceptor';

describe('AuthInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let token: string | null;

  beforeEach(() => {
    token = 'test-token';

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([authInterceptor])
        ),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: {
            getToken: () => token
          }
        }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should attach JWT token when token exists', () => {
    http.get('/test-api').subscribe();

    const request = httpMock.expectOne('/test-api');

    expect(request.request.headers.get('Authorization'))
      .toBe('Bearer test-token');

    request.flush({});
  });

  it('should not attach Authorization header when token is missing', () => {
    token = null;

    http.get('/test-api').subscribe();

    const request = httpMock.expectOne('/test-api');

    expect(request.request.headers.has('Authorization')).toBe(false);

    request.flush({});
  });

  it('should not overwrite an existing Authorization header', () => {
    http.get('/test-api', {
      headers: {
        Authorization: 'Bearer existing-token'
      }
    }).subscribe();

    const request = httpMock.expectOne('/test-api');

    expect(request.request.headers.get('Authorization'))
      .toBe('Bearer existing-token');

    request.flush({});
  });
});
