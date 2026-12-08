import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Category } from '../../models/category';
import { CategoryService } from '../../services/category';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-categories',
  imports: [RouterLink, FormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class Categories implements OnInit {

  categories: Category[] = [];
  categoryName = '';
  description = '';
  editingCategoryId: number | null = null;

  errorMessage = '';
  successMessage = '';
  isLoading = false;
  isAdmin = false;

  constructor(
    private categoryService: CategoryService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.getUserRole() === 'Admin';
    this.loadCategories();
  }

  loadCategories(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Categories API error:', error);
        this.errorMessage = 'Unable to load categories. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  saveCategory(): void {
    if (!this.isAdmin) return;

    const name = this.categoryName.trim();

    if (!name) {
      this.errorMessage = 'Category name is required.';
      return;
    }

    if (name.length > 100) {
      this.errorMessage = 'Category name cannot exceed 100 characters.';
      return;
    }

    const category = {
      categoryName: name,
      description: this.description.trim()
    };

    this.errorMessage = '';
    this.successMessage = '';

    if (this.editingCategoryId !== null) {
      this.categoryService.updateCategory(
        this.editingCategoryId,
        category
      ).subscribe({
        next: () => {
          this.successMessage = 'Category updated successfully!';
          this.resetForm();
          this.loadCategories();
        },
        error: (error) => {
          this.errorMessage = error.error || 'Unable to update category.';
          this.cdr.detectChanges();
        }
      });
    } else {
      this.categoryService.addCategory(category).subscribe({
        next: () => {
          this.successMessage = 'Category added successfully!';
          this.resetForm();
          this.loadCategories();
        },
        error: (error) => {
          this.errorMessage = error.error || 'Unable to add category.';
          this.cdr.detectChanges();
        }
      });
    }
  }

  editCategory(category: Category): void {
    if (!this.isAdmin) return;

    this.editingCategoryId = category.categoryId;
    this.categoryName = category.categoryName;
    this.description = category.description || '';
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelEdit(): void {
    if (!this.isAdmin) return;
    this.resetForm();
  }

  resetForm(): void {
    this.categoryName = '';
    this.description = '';
    this.editingCategoryId = null;
  }

  deleteCategory(id: number): void {
    if (!this.isAdmin) return;

    if (!confirm('Are you sure you want to delete this category?')) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.categoryService.deleteCategory(id).subscribe({
      next: () => {
        this.successMessage = 'Category deleted successfully!';
        this.loadCategories();
      },
      error: (error) => {
        this.errorMessage = typeof error.error === 'string'
          ? error.error
          : 'Unable to delete category. Products may be associated with it.';
        this.cdr.detectChanges();
      }
    });
  }
}
