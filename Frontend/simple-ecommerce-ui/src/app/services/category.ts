import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category } from '../models/category';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private readonly apiUrl = 'http://localhost:5066/api/Categories';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  getCategoryById(id: number): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  addCategory(category: {
    categoryName: string;
    description?: string;
  }): Observable<Category> {
    return this.http.post<Category>(this.apiUrl, category, {
      headers: this.getHeaders()
    });
  }

  updateCategory(id: number, category: {
    categoryName: string;
    description?: string;
  }): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, category, {
      headers: this.getHeaders()
    });
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }
}
