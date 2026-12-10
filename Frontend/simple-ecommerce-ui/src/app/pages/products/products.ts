import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Cart } from '../../services/cart';
import {
  ProductService,
  ProductRequest,
  ProductSearchRequest
} from '../../services/product';
import { CartApiService } from '../../services/cart-api';
import { AuthService } from '../../services/auth';
import { CategoryService } from '../../services/category';
import { Product } from '../../models/product';
import { Category } from '../../models/category';

@Component({
  imports: [RouterLink, FormsModule],
  selector: 'app-products',
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products implements OnInit {

  searchTerm = '';
  selectedCategoryId: number | null = null;
  minPrice: number | null = null;
  maxPrice: number | null = null;
  sortBy = 'productId';
  sortOrder = 'asc';

  products: Product[] = [];
  categories: Category[] = [];

  currentPage = 1;
  pageSize = 10;
  totalRecords = 0;
  totalPages = 0;

  errorMessage = '';
  successMessage = '';
  isLoading = false;
  isSaving = false;

  isAdmin = false;
  showForm = false;
  editingProductId: number | null = null;
  selectedImage: File | null = null;

  formData: ProductRequest = this.emptyForm();

  constructor(
    private cartService: Cart,
    private productService: ProductService,
    private cartApiService: CartApiService,
    private authService: AuthService,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.getUserRole()?.toLowerCase() === 'admin';
    this.loadProducts();

    if (this.isAdmin) {
      this.loadCategories();
    } else {
      this.loadCategories();
    }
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

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const request: ProductSearchRequest = {
      searchTerm: this.searchTerm.trim() || undefined,
      categoryId: this.selectedCategoryId || undefined,
      minPrice: this.minPrice ?? undefined,
      maxPrice: this.maxPrice ?? undefined,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder,
      pageNumber: this.currentPage,
      pageSize: this.pageSize
    };

    this.productService.searchProducts(request).subscribe({
      next: (result) => {
        this.products = result.items;
        this.totalRecords = result.totalRecords;
        this.currentPage = result.pageNumber;
        this.totalPages = result.totalPages;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Products search API error:', error);
        this.errorMessage = 'Unable to load products. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Categories loading error:', error);
        this.errorMessage = 'Unable to load categories.';
        this.cdr.detectChanges();
      }
    });
  }

  get filteredProducts(): Product[] {
    return this.products;
  }

  get cartCount(): number {
    return this.cartService.getCartItems().reduce(
      (total, item) => total + item.quantity,
      0
    );
  }

  searchProducts(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
    this.currentPage = 1;
    this.loadProducts();
  }

  applyFilters(): void {
    if (
      this.minPrice !== null &&
      this.maxPrice !== null &&
      this.minPrice > this.maxPrice
    ) {
      this.errorMessage = 'Minimum price cannot be greater than maximum price.';
      return;
    }

    if (
      (this.minPrice !== null && this.minPrice < 0) ||
      (this.maxPrice !== null && this.maxPrice < 0)
    ) {
      this.errorMessage = 'Price cannot be negative.';
      return;
    }

    this.currentPage = 1;
    this.loadProducts();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.loadProducts();
  }

  openAddForm(): void {
    this.editingProductId = null;
    this.formData = this.emptyForm();
    this.selectedImage = null;
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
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
    this.selectedImage = null;
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.editingProductId = null;
    this.selectedImage = null;
    this.formData = this.emptyForm();
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      this.errorMessage = 'Only JPG, PNG and WEBP images are allowed.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Image size must be 5 MB or less.';
      input.value = '';
      return;
    }

    this.selectedImage = file;
    this.errorMessage = '';
  }

  getImageUrl(imageUrl?: string): string {
    if (!imageUrl) return '';
    if (imageUrl.startsWith('http')) return imageUrl;
    return `http://localhost:5066${imageUrl}`;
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

    this.isSaving = true;
    this.errorMessage = '';

    const request: ProductRequest = {
      ...this.formData,
      productName: this.formData.productName.trim()
    };

    if (this.selectedImage) {
      this.productService.uploadProductImage(this.selectedImage).subscribe({
        next: (response) => {
          request.imageUrl = response.imageUrl;
          this.saveProductRequest(request);
        },
        error: (error) => this.saveError(error)
      });
    } else {
      this.saveProductRequest(request);
    }
  }

  private saveProductRequest(request: ProductRequest): void {
    if (this.editingProductId !== null) {
      this.productService.updateProduct(this.editingProductId, request).subscribe({
        next: () => this.saveSuccess('Product updated successfully!'),
        error: (error: any) => this.saveError(error)
      });
    } else {
      this.productService.addProduct(request).subscribe({
        next: () => this.saveSuccess('Product added successfully!'),
        error: (error: any) => this.saveError(error)
      });
    }
  }

  private saveSuccess(message: string): void {
    this.isSaving = false;
    this.successMessage = message;
    this.closeForm();
    this.loadProducts();
    this.cdr.detectChanges();
  }

  private saveError(error: any): void {
    console.error('Product save error:', error);
    this.isSaving = false;
    this.errorMessage = error.error || 'Unable to save product.';
    this.cdr.detectChanges();
  }

  deleteProduct(product: Product): void {
    if (!confirm(`Are you sure you want to delete "${product.productName}"?`)) {
      return;
    }

    this.productService.deleteProduct(product.productId).subscribe({
      next: () => {
        this.successMessage = 'Product deleted successfully!';
        this.errorMessage = '';
        this.loadProducts();
      },
      error: (error) => {
        console.error('Delete product error:', error);
        this.errorMessage = error.error || 'Unable to delete product.';
        this.cdr.detectChanges();
      }
    });
  }

  addToCart(product: Product): void {
    this.cartApiService.addToCart(product.productId, 1).subscribe({
      next: () => {
        this.cartService.addToCart({
          productId: product.productId,
          name: product.productName,
          price: product.price,
          icon: '&#128230;',
          imageUrl: product.imageUrl
        });

        alert('Product added to cart successfully!');
      },
      error: (error) => {
        alert(error.error || 'Unable to add product to cart.');
      }
    });
  }
}
