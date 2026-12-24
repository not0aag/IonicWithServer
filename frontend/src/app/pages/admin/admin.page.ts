import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { readApiError } from '../../core/api-error';
import type { Product } from '../../core/models';
import { NetworkService } from '../../core/network.service';
import { ProductService } from '../../core/product.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  imports: [
    CurrencyPipe,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
  ],
})
export class AdminPage {
  private readonly productsApi = inject(ProductService);
  private readonly alert = inject(AlertController);
  private readonly toast = inject(ToastController);
  readonly network = inject(NetworkService);

  readonly products = signal<Product[]>([]);
  readonly error = signal('');

  constructor() {
    void this.load();
  }

  async load(): Promise<void> {
    this.error.set('');
    try {
      const response = await this.productsApi.list({ page: 1, limit: 100, sort: 'name' });
      this.products.set(response.data);
    } catch (error) {
      this.error.set(readApiError(error, 'Unable to load inventory.'));
    }
  }

  async confirmDelete(product: Product): Promise<void> {
    if (!this.network.online()) {
      const toast = await this.toast.create({
        message: 'Reconnect to change inventory.',
        duration: 1800,
        color: 'warning',
      });
      await toast.present();
      return;
    }

    const alert = await this.alert.create({
      header: 'Delete product?',
      message: `${product.name} will be removed from the catalog.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            void this.deleteProduct(product);
          },
        },
      ],
    });
    await alert.present();
  }

  private async deleteProduct(product: Product): Promise<void> {
    const previous = this.products();
    this.products.set(previous.filter((item) => item.id !== product.id));
    try {
      await this.productsApi.remove(product.id);
    } catch (error) {
      this.products.set(previous);
      const toast = await this.toast.create({
        message: readApiError(error, 'Unable to delete this product.'),
        duration: 2000,
        color: 'danger',
      });
      await toast.present();
    }
  }
}
