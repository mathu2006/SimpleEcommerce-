import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Product, } from '../../models/product';
import { Category } from '../../models/category';
import { ProductRequest, ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-products.html',
  styleUrl: './admin-products.css'
})
export class AdminProducts implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  showForm = false;
  editingProductId: number | null = null;

  formData: ProductRequest = this.emptyForm();

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  emptyForm(): ProductRequest {
    return {
      productName: '',
      description: '',
      price: 0,
      categoryId: 0,
      imageUrl: ''
    };
  }

  loadData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Products loading error:', error);
        this.errorMessage = 'Products load panna mudiyala.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });

    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Categories loading error:', error);
        this.errorMessage = 'Categories load panna mudiyala.';
        this.cdr.detectChanges();
      }
    });
  }

  openAddForm(): void {
    this.editingProductId = null;
    this.formData = this.emptyForm();
    this.showForm = true;
    this.successMessage = '';
    this.errorMessage = '';
  }

  openEditForm(product: Product): void {
    this.editingProductId = product.productId;
    this.formData = {
      productName: product.productName,
      description: product.description || '',
      price: product.price,
      categoryId: product.categoryId,
      imageUrl: product.imageUrl || ''
    };
    this.showForm = true;
    this.successMessage = '';
    this.errorMessage = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.editingProductId = null;
    this.formData = this.emptyForm();
  }

  saveProduct(): void {
    if (
      !this.formData.productName.trim() ||
      this.formData.price <= 0 ||
      this.formData.categoryId <= 0
    ) {
      this.errorMessage = 'Product name, valid price and category required.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request: ProductRequest = {
      ...this.formData,
      productName: this.formData.productName.trim()
    };

    if (this.editingProductId !== null) {
      this.productService.updateProduct(this.editingProductId, request).subscribe({
        next: () => this.onSaveSuccess('Product updated successfully!'),
        error: (error: any) => this.onSaveError(error)
      });
    } else {
      this.productService.addProduct(request).subscribe({
        next: () => this.onSaveSuccess('Product added successfully!'),
        error: (error: any) => this.onSaveError(error)
      });
    }
  }

  private onSaveSuccess(message: string): void {
    this.saving = false;
    this.successMessage = message;
    this.closeForm();
    this.loadData();
    this.cdr.detectChanges();
  }

  private onSaveError(error: any): void {
    console.error('Save product error:', error);
    this.saving = false;
    this.errorMessage = error.error || 'Unable to save product.';
    this.cdr.detectChanges();
  }
  deleteProduct(product: Product): void {
    const confirmed = confirm(
      `Are you sure you want to delete "${product.productName}"?`
    );

    if (!confirmed) {
      return;
    }

    this.productService.deleteProduct(product.productId).subscribe({
      next: () => {
        this.successMessage = 'Product deleted successfully!';
        this.errorMessage = '';
        this.loadData();
      },
      error: (error) => {
        console.error('Delete product error:', error);
        this.errorMessage = error.error || 'Unable to delete product.';
        this.cdr.detectChanges();
      }
    });
  }
}

