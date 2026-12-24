import { CurrencyPipe } from '@angular/common';
import { Component, inject, input, signal } from '@angular/core';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { readApiError } from '../../core/api-error';
import { CartService } from '../../core/cart.service';
import type { Product } from '../../core/models';
import { NetworkService } from '../../core/network.service';
import { ProductService } from '../../core/product.service';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.page.html',
  styleUrls: ['./product-detail.page.scss'],
  imports: [CurrencyPipe, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonBadge, IonButton],
})
export class ProductDetailPage {
  readonly id = input.required<string>();
  private readonly productsApi = inject(ProductService);
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastController);
  readonly network = inject(NetworkService);

  readonly product = signal<Product | null>(null);
  readonly error = signal('');
  readonly quantity = signal(1);

  constructor() {
    queueMicrotask(() => void this.load());
  }

  async load(): Promise<void> {
    this.error.set('');
    try {
      const product = await this.productsApi.getById(Number(this.id()));
      this.product.set(product);
      this.quantity.set(product.quantity > 0 ? 1 : 0);
    } catch (error) {
      this.error.set(readApiError(error, 'Unable to load this product.'));
    }
  }

  changeQuantity(delta: number): void {
    const product = this.product();
    if (!product) {
      return;
    }
    const next = Math.min(product.quantity, Math.max(1, this.quantity() + delta));
    this.quantity.set(next);
  }

  async addToCart(): Promise<void> {
    const product = this.product();
    if (!product || product.quantity < 1) {
      return;
    }
    if (!this.network.online()) {
      const toast = await this.toast.create({
        message: 'Reconnect to add items to your cart.',
        duration: 1800,
        color: 'warning',
      });
      await toast.present();
      return;
    }
    await this.cart.add(product, this.quantity());
    const toast = await this.toast.create({
      message: `${product.name} added to cart`,
      duration: 1400,
      color: 'success',
    });
    await toast.present();
  }
}
