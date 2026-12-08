import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth';
import { adminGuard } from './admin.guard';

describe('AdminGuard', () => {
  let token: string | null;
  let role: string | null;
  let router: Router;

  beforeEach(() => {
    token = null;
    role = null;

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            getToken: () => token,
            getUserRole: () => role
          }
        }
      ]
    });

    router = TestBed.inject(Router);
  });

  it('should redirect to login when token is missing', () => {
    const result = TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );

    expect(router.serializeUrl(result as ReturnType<Router['createUrlTree']>))
      .toBe('/login');
  });

  it('should redirect customer to products page', () => {
    token = 'customer-token';
    role = 'Customer';

    const result = TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );

    expect(router.serializeUrl(result as ReturnType<Router['createUrlTree']>))
      .toBe('/products');
  });

  it('should allow access for admin', () => {
    token = 'admin-token';
    role = 'Admin';

    const result = TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );

    expect(result).toBe(true);
  });
});
