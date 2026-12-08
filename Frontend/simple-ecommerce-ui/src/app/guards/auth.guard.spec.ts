import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth';
import { authGuard } from './auth.guard';

describe('AuthGuard', () => {
  let token: string | null;
  let router: Router;

  beforeEach(() => {
    token = null;

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            getToken: () => token
          }
        }
      ]
    });

    router = TestBed.inject(Router);
  });

  it('should redirect to login when token is missing', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );

    expect(router.serializeUrl(result as ReturnType<Router['createUrlTree']>))
      .toBe('/login');
  });

  it('should allow access when token exists', () => {
    token = 'test-token';

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );

    expect(result).toBe(true);
  });
});
