import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';

import type { CategoryCount, PaginatedProducts, Product, ProductDraft, ProductQuery } from './models';
import { StorageService } from './storage.service';

const LIST_CACHE = 'harbor.products.cache';
const DETAIL_CACHE_PREFIX = 'harbor.product.';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  async list(query: ProductQuery = {}): Promise<PaginatedProducts> {
    let params = new HttpParams().set('page', String(query.page ?? 1)).set('limit', String(query.limit ?? 12));

    if (query.search) params = params.set('search', query.search);
    if (query.category) params = params.set('category', query.category);
    if (query.minPrice != null) params = params.set('minPrice', String(query.minPrice));
    if (query.maxPrice != null) params = params.set('maxPrice', String(query.maxPrice));
    if (query.inStock != null) params = params.set('inStock', String(query.inStock));
    if (query.sort) params = params.set('sort', query.sort);

    try {
      const response = await firstValueFrom(
        this.http.get<PaginatedProducts>(`${environment.apiUrl}/api/products`, { params }),
      );
      if ((query.page ?? 1) === 1) {
        await this.storage.setJson(LIST_CACHE, response);
      }
      for (const product of response.data) {
        await this.storage.setJson(`${DETAIL_CACHE_PREFIX}${product.id}`, product);
      }
      return response;
    } catch (error) {
      const cached = await this.storage.getJson<PaginatedProducts>(LIST_CACHE);
      if (cached && (query.page ?? 1) === 1 && !query.search && !query.category) {
        return cached;
      }
      throw error;
    }
  }

  async getById(id: number): Promise<Product> {
    try {
      const product = await firstValueFrom(this.http.get<Product>(`${environment.apiUrl}/api/products/${id}`));
      await this.storage.setJson(`${DETAIL_CACHE_PREFIX}${id}`, product);
      return product;
    } catch (error) {
      const cached = await this.storage.getJson<Product>(`${DETAIL_CACHE_PREFIX}${id}`);
      if (cached) {
        return cached;
      }
      throw error;
    }
  }

  categories(): Promise<CategoryCount[]> {
    return firstValueFrom(this.http.get<CategoryCount[]>(`${environment.apiUrl}/api/categories`));
  }

  create(draft: ProductDraft): Promise<Product> {
    return firstValueFrom(this.http.post<Product>(`${environment.apiUrl}/api/products`, draft));
  }

  update(id: number, draft: Partial<ProductDraft>): Promise<Product> {
    return firstValueFrom(this.http.patch<Product>(`${environment.apiUrl}/api/products/${id}`, draft));
  }

  remove(id: number): Promise<Product> {
    return firstValueFrom(this.http.delete<Product>(`${environment.apiUrl}/api/products/${id}`));
  }
}
