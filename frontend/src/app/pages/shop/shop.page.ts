import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonItem,
  IonModal,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  IonInput,
  IonToggle,
} from '@ionic/angular';

import { readApiError } from '../../core/api-error';
import type { CategoryCount, Product, ProductSort } from '../../core/models';
import { NetworkService } from '../../core/network.service';
import { ProductService } from '../../core/product.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';

@Component({
  selector: 'app-shop',
  templateUrl: './shop.page.html',
  styleUrls: ['./shop.page.scss'],
  imports: [
    FormsModule,
    ProductCardComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonSearchbar,
    IonChip,
    IonSelect,
    IonSelectOption,
    IonRefresher,
    IonRefresherContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonSkeletonText,
    IonModal,
    IonItem,
    IonInput,
    IonToggle,
  ],
})
export class ShopPage {
  private readonly productsApi = inject(ProductService);
  readonly network = inject(NetworkService);

  readonly products = signal<Product[]>([]);
  readonly categories = signal<CategoryCount[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly page = signal(1);
  readonly total = signal(0);
  readonly filterOpen = signal(false);

  search = '';
  category = '';
  sort: ProductSort = 'createdAt';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  inStock = false;

  constructor() {
    void this.bootstrap();
  }

  async bootstrap(): Promise<void> {
    try {
      this.categories.set(await this.productsApi.categories());
    } catch {
      this.categories.set([]);
    }
    await this.reload();
  }

  async reload(event?: CustomEvent): Promise<void> {
    this.page.set(1);
    this.loading.set(true);
    this.error.set('');
    try {
      const response = await this.productsApi.list(this.currentQuery(1));
      this.products.set(response.data);
      this.total.set(response.total);
    } catch (error) {
      this.error.set(readApiError(error, 'Unable to load products.'));
    } finally {
      this.loading.set(false);
      (event?.target as HTMLIonRefresherElement | undefined)?.complete();
    }
  }

  async loadMore(event: CustomEvent): Promise<void> {
    const nextPage = this.page() + 1;
    try {
      const response = await this.productsApi.list(this.currentQuery(nextPage));
      this.products.update((current) => [...current, ...response.data]);
      this.page.set(nextPage);
      this.total.set(response.total);
    } finally {
      (event.target as HTMLIonInfiniteScrollElement).complete();
    }
  }

  selectCategory(category: string): void {
    this.category = this.category === category ? '' : category;
    void this.reload();
  }

  applyFilters(): void {
    this.filterOpen.set(false);
    void this.reload();
  }

  get hasMore(): boolean {
    return this.products().length < this.total();
  }

  private currentQuery(page: number) {
    return {
      page,
      limit: 8,
      search: this.search.trim() || undefined,
      category: this.category || undefined,
      sort: this.sort,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice,
      inStock: this.inStock ? true : null,
    };
  }
}
