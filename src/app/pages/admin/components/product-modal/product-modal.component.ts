import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Product } from '../../../../models/product';
import { environment } from '../../../../../environments/environment';

@Component({
    selector: 'app-product-modal',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './product-modal.component.html',
})
export class ProductModalComponent implements OnChanges {
    @Input() visible = false;
    @Input() editingProduct: Product | null = null;
    @Input() categories: any[] = [];
    @Input() brands: any[] = [];

    @Output() onClose = new EventEmitter<void>();
    @Output() onSave = new EventEmitter<FormData>();

    form: FormGroup;
    selectedFile: File | null = null;
    imagePreview: string | null = null;
    loading = false;
    errorMsg = '';

    constructor(private fb: FormBuilder) {
        // 1. Agregamos los nuevos campos al FormGroup
        this.form = this.fb.group({
            name: ['', Validators.required],
            description: ['', Validators.required],
            price: [null, [Validators.required, Validators.min(0)]],
            stock: [0, [Validators.required, Validators.min(0)]],
            categoryId: [null, Validators.required], // Nuevo campo
            brandId: [null, Validators.required],    // Nuevo campo
        });
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['editingProduct'] || changes['visible']) {
            this.errorMsg = '';
            this.selectedFile = null;

            if (this.editingProduct) {
                // 2. Parcheamos los valores incluyendo Category y Brand
                this.form.patchValue({
                    name: this.editingProduct.name,
                    description: this.editingProduct.description,
                    price: this.editingProduct.price,
                    stock: this.editingProduct.stock,
                    // Ajustamos para leer la propiedad con guion bajo que viene del server
                    categoryId: (this.editingProduct as any).category_id,
                    brandId: (this.editingProduct as any).brand_id,
                });

                this.imagePreview = this.editingProduct.image_url
                    ? `${environment.apiUrl}${this.editingProduct.image_url}`
                    : null;
            } else {
                // Al ser nuevo, reseteamos a valores nulos/por defecto
                this.form.reset({ stock: 0, categoryId: null, brandId: null });
                this.imagePreview = null;
            }
        }
    }

    isInvalid(field: string): boolean {
        const control = this.form.get(field);
        return !!(control?.invalid && control?.touched);
    }

    onFileChange(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files?.length) {
            this.selectedFile = input.files[0];
            const reader = new FileReader();
            reader.onload = () => (this.imagePreview = reader.result as string);
            reader.readAsDataURL(this.selectedFile);
        }
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const values = this.form.value;
        const formData = new FormData();

        formData.append('name', values.name);
        formData.append('description', values.description);
        formData.append('price', values.price.toString());
        formData.append('stock', values.stock.toString());

        // CAMBIO AQUÍ: Usamos guion bajo para que coincida con tu base de datos
        if (values.categoryId) {
            formData.append('category_id', values.categoryId.toString());
        }
        if (values.brandId) {
            formData.append('brand_id', values.brandId.toString());
        }

        if (this.selectedFile) {
            formData.append('image', this.selectedFile);
        }

        this.onSave.emit(formData);
    }

    setLoading(value: boolean): void {
        this.loading = value;
    }

    setError(msg: string): void {
        this.errorMsg = msg;
    }
}