import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, ProductsResponse } from '../../models/product';
import { environment } from '../../../environments/environment';

export type { Product, ProductsResponse } from '../../models/product';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly API = `${environment.apiUrl}/api/products`;

  constructor(private http: HttpClient) {}

  getProducts(
    page = 1,
    limit = 10,
    search = '',
    stockMax?: number,
    brandId?: string,
    sortBy = 'newest'
  ): Observable<ProductsResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('sort', sortBy);

    if (search) params = params.set('search', search);
    if (stockMax) params = params.set('stock_max', stockMax.toString());
    if (brandId) params = params.set('brand_id', brandId);

    return this.http.get<ProductsResponse>(this.API, { params });
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.API}/${id}`);
  }

  createProduct(formData: FormData): Observable<{ message: string; product: Product }> {
    return this.http.post<{ message: string; product: Product }>(this.API, formData);
  }

  updateProduct(id: number, formData: FormData): Observable<{ message: string; product: Product }> {
    return this.http.put<{ message: string; product: Product }>(`${this.API}/${id}`, formData);
  }

  deleteProduct(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API}/${id}`);
  }
}