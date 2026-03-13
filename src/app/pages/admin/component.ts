import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product';
import { AuthService } from '../../core/services/auth';
import { ToastService } from '../../core/services/toast';
import { ToastComponent } from '../../shared/component/toast';
import { ProductTableComponent } from './components/product-table/product-table.component';
import { ProductModalComponent } from './components/product-modal/product-modal.component';
import { Product } from '../../models/product';
import { MetadataService } from '../../core/services/metadata.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ToastComponent,
    ProductTableComponent,
    ProductModalComponent,
  ],
  templateUrl: './component.html',
})
export class AdminComponent implements OnInit {
  @ViewChild('productModal') productModal!: ProductModalComponent;

  products: Product[] = [];
  pagination = { total: 0, page: 1, limit: 10, totalPages: 1 };
  showModal = false;
  editingProduct: Product | null = null;

  // 1. AGREGA LA VARIABLE CATEGORIES
  brands: any[] = [];
  categories: any[] = []; // <--- Faltaba esta
  selectedBrandId: string = '';
  selectedBrandName: string = 'Todas';

  isLowStockFilterActive = false;
  totalCriticalItems = 0;

  constructor(
    private productService: ProductService,
    private authService: AuthService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef,
    private metadataService: MetadataService
  ) { }

  ngOnInit(): void {
    this.loadProducts();
    this.loadBrands();
    this.loadCategories(); // 2. LLAMA A CARGAR CATEGORÍAS
  }

  loadBrands(): void {
    this.metadataService.getBrands().subscribe(res => {
      // Esto asegura que la vista se entere del cambio de forma segura
      setTimeout(() => {
        this.brands = res;
        this.cdr.markForCheck();
      });
    });
  }

  loadCategories(): void {
    this.metadataService.getCategories().subscribe(res => {
      setTimeout(() => {
        this.categories = res;
        this.cdr.markForCheck();
      });
    });
  }

  // 3. NUEVO: Captura el cambio de marca y recarga productos
  onBrandFilterChange(event: any): void {
    const brandId = event.target.value;
    this.selectedBrandId = brandId;

    // Buscamos el nombre para mostrarlo en la tarjeta del UI
    const brand = this.brands.find(b => b.id == brandId);
    this.selectedBrandName = brand ? brand.name : 'Todas';

    this.pagination.page = 1; // Reiniciar paginación
    this.loadProducts();
  }

  loadProducts(): void {
    const stockFilter = this.isLowStockFilterActive ? 5 : undefined;

    // 4. ACTUALIZADO: Pasamos selectedBrandId al servicio
    this.productService.getProducts(
      this.pagination.page,
      this.pagination.limit,
      '', // search
      stockFilter,
      this.selectedBrandId // <--- Filtro de marca enviado
    ).subscribe({
      next: (res) => {
        this.products = [...res.data];
        this.pagination = { ...res.pagination };

        if (!this.isLowStockFilterActive) {
          this.updateCriticalCount();
        }

        this.cdr.detectChanges();
      },
      error: () => this.toast.error('Error al cargar productos'),
    });
  }

  updateCriticalCount(): void {
    this.productService.getProducts(1, 1000, '', 5).subscribe(res => {
      this.totalCriticalItems = res.pagination.total;
    });
  }



  toggleLowStockFilter(): void {
    this.isLowStockFilterActive = !this.isLowStockFilterActive;
    this.pagination.page = 1;
    this.loadProducts();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.pagination.totalPages) return;
    this.pagination.page = page;
    this.loadProducts();
  }

  openModal(product?: Product): void {
    this.editingProduct = product || null;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingProduct = null;
  }

  /**
     * NUEVO MÉTODO: Gestión rápida de Categorías y Marcas
     * Colocado aquí para agrupar la lógica de apertura de ventanas/prompts
     */
  openQuickModal(type: 'category' | 'brand'): void {
    const title = type === 'category' ? 'Nueva Categoría' : 'Nueva Marca';
    const name = prompt(`Ingrese el nombre de la ${title}:`);

    if (name && name.trim().length > 0) {
      const data = { name: name.trim() };

      const request$ = type === 'category'
        ? this.metadataService.createCategory(data)
        : this.metadataService.createBrand(data);

      request$.subscribe({
        next: () => {
          this.toast.success(`✅ ${title} creada correctamente`);
          // Recargamos las listas para que el select del formulario se actualice solo
          if (type === 'category') {
            this.loadCategories();
          } else {
            this.loadBrands();
          }
        },
        error: (err) => {
          this.toast.error(err.error?.message || `Error al crear ${type}`);
        }
      });
    }
  }



  saveProduct(formData: FormData): void {
    this.productModal.setLoading(true);
    // LOG 3: Ver si estamos en modo Edición o Creación
    console.log('¿Es edición?:', !!this.editingProduct);
    if (this.editingProduct) console.log('ID a editar:', this.editingProduct.id);

    const request$ = this.editingProduct
      ? this.productService.updateProduct(this.editingProduct.id, formData)
      : this.productService.createProduct(formData);

    request$.subscribe({
      next: (response) => {
        console.log('--- RESPUESTA DEL SERVIDOR ---', response); // LOG 4
        this.toast.success(this.editingProduct ? '✅ Actualizado' : '✅ Creado');

        // La solución mágica: envolver en setTimeout para moverlo al siguiente ciclo de ejecución
        setTimeout(() => {
          this.productModal.setLoading(false);
          this.closeModal();
          this.loadProducts();
        });
      },
      error: (err) => {
        console.error('--- ERROR EN PETICIÓN ---', err); // LOG 5
        // También aquí para evitar el error si falla
        setTimeout(() => {
          this.productModal.setLoading(false);
          this.productModal.setError(err.error?.message || 'Error al guardar');
        });
        this.toast.error('Error al guardar el producto');
      },
    });
  }

  deleteProduct(id: number): void {
    if (!confirm('¿Seguro que quieres eliminar este producto?')) return;
    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.toast.success('🗑️ Producto eliminado');
        this.loadProducts();
      },
      error: () => this.toast.error('Error al eliminar'),
    });
  }

  logout(): void {
    this.authService.logout();
  }
}