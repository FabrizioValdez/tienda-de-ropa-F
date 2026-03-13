import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MetadataService {
  private readonly API_BRANDS = 'http://localhost:3000/api/brands';
  private readonly API_CATEGORIES = 'http://localhost:3000/api/categories';

  constructor(private http: HttpClient) {}

  // --- MÉTODOS PARA MARCAS (BRANDS) ---
  getBrands(): Observable<any[]> {
    return this.http.get<any[]>(this.API_BRANDS);
  }

  createBrand(data: { name: string }): Observable<any> {
    return this.http.post<any>(this.API_BRANDS, data);
  }

  // --- MÉTODOS PARA CATEGORÍAS (CATEGORIES) ---
  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(this.API_CATEGORIES);
  }

  createCategory(data: { name: string }): Observable<any> {
    return this.http.post<any>(this.API_CATEGORIES, data);
  }
}