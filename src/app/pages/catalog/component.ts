import { Component, OnInit, ChangeDetectorRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product';
import { Product, ProductsResponse } from '../../models/product';
import { environment } from '../../../environments/environment';

interface SortOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50">

      <!-- Navbar -->
      <nav class="bg-white shadow-sm sticky top-0 z-50">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <div class="flex items-center gap-2">
            <span class="text-2xl">🛍️</span>
            <h1 class="text-xl font-bold text-gray-800">Tienda</h1>
          </div>
          <a routerLink="/admin"
            class="text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium transition">
            Admin →
          </a>
        </div>
      </nav>

      <!-- Hero -->
      <div class="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h2 class="text-3xl sm:text-4xl font-bold mb-3">Nuestros Productos</h2>
        <p class="text-blue-200 text-lg mb-8">Descubre nuestra colección completa</p>
        <div class="max-w-md mx-auto relative">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          <input
            type="text"
            [(ngModel)]="searchTerm"
            (ngModelChange)="onSearch()"
            placeholder="Buscar productos..."
            class="w-full pl-11 pr-5 py-3.5 rounded-2xl text-gray-800 focus:outline-none shadow-lg text-sm"
          />
        </div>
      </div>

      <!-- Contenido -->
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">

        <!-- Filtros y Ordenamiento -->
        @if (!loading && products.length > 0) {
          <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
            <p class="text-sm text-gray-500">
              Mostrando <span class="font-semibold text-gray-700">{{ products.length }}</span>
              de <span class="font-semibold text-gray-700">{{ pagination.total }}</span> productos
              @if (searchTerm) { para "<span class="text-blue-600">{{ searchTerm }}</span>" }
            </p>
            <div class="flex items-center gap-3">
              <label class="text-sm text-gray-600 font-medium">Ordenar:</label>
              <select
                [(ngModel)]="sortBy"
                (ngModelChange)="onSortChange()"
                class="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                @for (option of sortOptions; track option.value) {
                  <option [value]="option.value">{{ option.label }}</option>
                }
              </select>
            </div>
          </div>
        }

        <!-- Loading -->
        @if (loading) {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (i of [1,2,3,4,5,6]; track i) {
              <div class="bg-white rounded-2xl shadow-sm overflow-hidden animate-pulse">
                <div class="h-52 bg-gray-200"></div>
                <div class="p-5 space-y-3">
                  <div class="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div class="h-3 bg-gray-100 rounded w-full"></div>
                  <div class="h-3 bg-gray-100 rounded w-2/3"></div>
                </div>
              </div>
            }
          </div>
        }

        <!-- Sin resultados -->
        @if (!loading && products.length === 0) {
          <div class="text-center py-20 sm:py-24">
            <div class="relative inline-block">
              <p class="text-7xl sm:text-8xl">📦</p>
              @if (hasFilters()) {
                <div class="absolute -bottom-2 -right-2 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                  0
                </div>
              }
            </div>
            <p class="text-xl font-medium text-gray-600 mt-6">No se encontraron productos</p>
            <p class="text-gray-400 mt-2 text-sm">
              @if (hasFilters()) {
                Intenta con otros filtros o
                <button (click)="clearFilters()" class="text-blue-600 hover:underline">limpiar filtros</button>
              } @else {
                Vuelve más tarde para ver nuevos productos
              }
            </p>
          </div>
        }

        <!-- Grid -->
        @if (!loading && products.length > 0) {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (product of products; track product.id) {
              <div class="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group border border-gray-100 hover:border-blue-200">
                <!-- Imagen -->
                <div class="h-52 bg-gray-100 overflow-hidden relative">
                  @if (product.image_url) {
                    <img
                      [src]="environment.apiUrl + product.image_url"
                      [alt]="product.name"
                      class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                  } @else {
                    <div class="w-full h-full flex items-center justify-center text-gray-200 text-7xl bg-gradient-to-br from-gray-50 to-gray-100">
                      🖼️
                    </div>
                  }
                  <!-- Badge stock -->
                  @if (product.stock === 0) {
                    <div class="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                      Agotado
                    </div>
                  } @else if (product.stock <= 3) {
                    <div class="absolute top-3 right-3 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                      ¡Últimas!
                    </div>
                  }
                  <!-- Quick view overlay -->
                  <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <span class="bg-white text-gray-800 px-4 py-2 rounded-full text-sm font-medium transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      Ver detalles
                    </span>
                  </div>
                </div>

                <!-- Info -->
                <div class="p-5">
                  <div class="flex items-start justify-between gap-2 mb-2">
                    <h3 class="font-bold text-gray-800 text-lg leading-tight">{{ product.name }}</h3>
                  </div>
                  
                  @if (product.Brand || product.Category) {
                    <div class="flex gap-2 mb-3">
                      @if (product.Category) {
                        <span class="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md">
                          {{ product.Category.name }}
                        </span>
                      }
                      @if (product.Brand) {
                        <span class="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md font-medium">
                          {{ product.Brand.name }}
                        </span>
                      }
                    </div>
                  }
                  
                  <p class="text-gray-400 text-sm mb-4 line-clamp-2 leading-relaxed">{{ product.description }}</p>

                  <div class="flex justify-between items-center">
                    <div class="flex flex-col">
                      <span class="text-2xl font-bold text-blue-600">S/ {{ product.price }}</span>
                      @if (product.size || product.color) {
                        <span class="text-xs text-gray-400">
                          @if (product.size) { Talla: {{ product.size }} }
                          @if (product.size && product.color) { • }
                          @if (product.color) { {{ product.color }} }
                        </span>
                      }
                    </div>
                    @if (product.stock > 0) {
                      <span class="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-full font-semibold border border-green-100">
                        {{ product.stock }} en stock
                      </span>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        }

        <!-- Paginación -->
        @if (!loading && pagination.totalPages > 1) {
          <div class="flex flex-wrap justify-center items-center gap-2 mt-12">
            <button
              (click)="changePage(pagination.page - 1)"
              [disabled]="pagination.page === 1"
              class="px-4 py-2.5 border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-100 transition text-sm font-medium"
            >← Anterior</button>

            @if (pagination.totalPages <= 7) {
              <div class="flex gap-1">
                @for (p of getPages(); track p) {
                  <button
                    (click)="changePage(p)"
                    class="w-10 h-10 rounded-xl text-sm font-medium transition"
                    [class]="p === pagination.page ? 'bg-blue-600 text-white shadow-md' : 'border border-gray-200 hover:bg-gray-50'"
                  >{{ p }}</button>
                }
              </div>
            } @else {
              <!-- Paginação com ellipsis -->
              <div class="flex gap-1">
                @for (p of getVisiblePages(); track p) {
                  @if (p === '...') {
                    <span class="px-2 text-gray-400">...</span>
                  } @else {
                    <button
                      (click)="changePage(+p)"
                      class="w-10 h-10 rounded-xl text-sm font-medium transition"
                      [class]="+p === pagination.page ? 'bg-blue-600 text-white shadow-md' : 'border border-gray-200 hover:bg-gray-50'"
                    >{{ p }}</button>
                  }
                }
              </div>
            }

            <button
              (click)="changePage(pagination.page + 1)"
              [disabled]="pagination.page === pagination.totalPages"
              class="px-4 py-2.5 border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-100 transition text-sm font-medium"
            >Siguiente →</button>
          </div>
        }

      </div>

      <!-- Back to top -->
      @if (showBackToTop) {
        <button
          (click)="scrollToTop()"
          class="fixed bottom-6 right-6 bg-blue-600 text-white w-12 h-12 rounded-full shadow-lg hover:bg-blue-700 transition-all transform hover:scale-110 flex items-center justify-center text-xl z-40"
        >
          ↑
        </button>
      }

      <!-- Footer simple -->
      <footer class="bg-white border-t border-gray-100 py-8 mt-12">
        <div class="max-w-6xl mx-auto px-6 text-center text-gray-500 text-sm">
          <p>© 2026 Tienda de ropa A_E. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  `,
})
export class CatalogComponent implements OnInit {
  environment = environment;
  products: Product[] = [];
  pagination = { total: 0, page: 1, limit: 9, totalPages: 1 };
  searchTerm = '';
  sortBy = 'newest';
  loading = false;
  showBackToTop = false;
  searchTimeout: ReturnType<typeof setTimeout> | undefined;

  sortOptions: SortOption[] = [
    { label: 'Más recientes', value: 'newest' },
    { label: 'Precio: menor a mayor', value: 'price_asc' },
    { label: 'Precio: mayor a menor', value: 'price_desc' },
    { label: 'Nombre A-Z', value: 'name_asc' },
  ];

  constructor(
    private productService: ProductService,
    private cdr: ChangeDetectorRef
  ) {}

  @HostListener('window:scroll')
  onScroll(): void {
    this.showBackToTop = window.scrollY > 400;
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.productService.getProducts(
      this.pagination.page,
      this.pagination.limit,
      this.searchTerm,
      undefined,
      undefined,
      this.sortBy
    ).subscribe({
      next: (res: ProductsResponse) => {
        this.products = [...res.data];
        this.pagination = { ...res.pagination };
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearch(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.pagination.page = 1;
      this.loadProducts();
    }, 400);
  }

  onSortChange(): void {
    this.pagination.page = 1;
    this.loadProducts();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.sortBy = 'newest';
    this.pagination.page = 1;
    this.loadProducts();
  }

  hasFilters(): boolean {
    return !!this.searchTerm || this.sortBy !== 'newest';
  }

  changePage(page: number): void {
    if (page < 1 || page > this.pagination.totalPages) return;
    this.pagination.page = page;
    this.loadProducts();
    this.scrollToTop();
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getPages(): number[] {
    const total = this.pagination.totalPages;
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  getVisiblePages(): (number | string)[] {
    const total = this.pagination.totalPages;
    const current = this.pagination.page;
    const pages: (number | string)[] = [];

    if (total <= 7) {
      return this.getPages();
    }

    pages.push(1);

    if (current > 3) {
      pages.push('...');
    }

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (current < total - 2) {
      pages.push('...');
    }

    pages.push(total);

    return pages;
  }
}