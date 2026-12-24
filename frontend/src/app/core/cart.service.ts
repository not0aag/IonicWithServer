import { Injectable, computed, inject, signal } from '@angular/core';

import type { CartItem, Product } from './models';
import { StorageService } from './storage.service';

const CART_KEY = 'harbor.cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly storage = inject(StorageService);
  private readonly itemsSignal = signal<CartItem[]>([]);
  private restored = false;

  readonly items = this.itemsSignal.asReadonly();
  readonly count = computed(() => this.itemsSignal().reduce((sum, item) => sum + item.quantity, 0));
  readonly total = computed(() =>
    this.itemsSignal().reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );

  async restore(): Promise<void> {
    if (this.restored) {
      return;
    }
    const stored = await this.storage.getJson<CartItem[]>(CART_KEY);
    this.itemsSignal.set(stored ?? []);
    this.restored = true;
  }

  async add(product: Product, quantity = 1): Promise<void> {
    await this.restore();
    const items = [...this.itemsSignal()];
    const existing = items.find((item) => item.product.id === product.id);
    if (existing) {
      existing.quantity = Math.min(product.quantity, existing.quantity + quantity);
      existing.product = product;
    } else {
      items.push({ product, quantity: Math.min(product.quantity, quantity) });
    }
    await this.persist(items.filter((item) => item.quantity > 0));
  }

  async setQuantity(productId: number, quantity: number): Promise<void> {
    await this.restore();
    const items = this.itemsSignal()
      .map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(0, Math.min(item.product.quantity, quantity)) }
          : item,
      )
      .filter((item) => item.quantity > 0);
    await this.persist(items);
  }

  async remove(productId: number): Promise<void> {
    await this.restore();
    await this.persist(this.itemsSignal().filter((item) => item.product.id !== productId));
  }

  async clear(): Promise<void> {
    await this.persist([]);
  }

  private async persist(items: CartItem[]): Promise<void> {
    this.itemsSignal.set(items);
    await this.storage.setJson(CART_KEY, items);
  }
}
