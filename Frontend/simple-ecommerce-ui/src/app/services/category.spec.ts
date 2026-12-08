import { TestBed } from '@angular/core/testing';
import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { CategoryService } from './category';
import { AuthService } from './auth';
import { authInterceptor } from '../interceptors/auth.interceptor';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;

  const apiUrl = 'http://localhost:5066/api/Categories';

  const mockCategory = {
    categoryName: 'Electronics',
    description: 'Electronic products'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([authInterceptor])
        ),
        provideHttpClientTesting(),
        CategoryService,
        {
          provide: AuthService,
          useValue: {
            getToken: () => 'test-token'
          }
        }
      ]
    });

    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should get all categories and attach JWT token', () => {
    service.getCategories().subscribe(result => {
      expect(result.length).toBe(1);
      expect(result[0].categoryName).toBe('Electronics');
    });

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-token');

    request.flush([{ categoryId: 1, ...mockCategory }]);
  });

  it('should get category by ID', () => {
    service.getCategoryById(1).subscribe(result => {
      expect(result.categoryName).toBe('Electronics');
    });

    const request = httpMock.expectOne(`${apiUrl}/1`);
    expect(request.request.method).toBe('GET');

    request.flush({ categoryId: 1, ...mockCategory });
  });

  it('should add a category', () => {
    service.addCategory(mockCategory).subscribe(result => {
      expect(result.categoryName).toBe('Electronics');
    });

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(mockCategory);

    request.flush({ categoryId: 1, ...mockCategory });
  });

  it('should update a category', () => {
    service.updateCategory(1, mockCategory).subscribe();

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(mockCategory);

    request.flush(null);
  });

  it('should delete a category', () => {
    service.deleteCategory(1).subscribe();

    const request = httpMock.expectOne(`${apiUrl}/1`);

    expect(request.request.method).toBe('DELETE');

    request.flush(null);
  });
});
