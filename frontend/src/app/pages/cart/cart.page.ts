import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonThumbnail,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { readApiError } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';
import { NetworkService } from '../../core/network.service';
import { OrderService } from '../../core/order.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  imports: [
    CurrencyPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonThumbnail,
    IonLabel,
    IonButton,
  ],
})
export class CartPage {
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  readonly network = inject(NetworkService);
  private readonly orders = inject(OrderService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);
  private readonly alert = inject(AlertController);

  readonly checkingOut = signal(false);

  async changeQuantity(productId: number, quantity: number): Promise<void> {
    await this.cart.setQuantity(productId, quantity);
  }

  async checkout(): Promise<void> {
    if (!this.auth.isAuthenticated()) {
      await this.router.navigate(['/login'], { queryParams: { returnUrl: '/tabs/cart' } });
      return;
    }
    if (!this.network.online()) {
      const toast = await this.toast.create({
        message: 'Checkout is unavailable while offline.',
        duration: 1800,
        color: 'warning',
      });
      await toast.present();
      return;
    }

    this.checkingOut.set(true);
    try {
      const order = await this.orders.checkout(this.cart.items());
      await this.cart.clear();
      const alert = await this.alert.create({
        header: 'Order placed',
        message: `Order #${order.id} is confirmed. Total $${order.total.toFixed(2)}.`,
        buttons: ['Keep shopping'],
      });
      await alert.present();
      await this.router.navigateByUrl('/tabs/shop');
    } catch (error) {
      const toast = await this.toast.create({
        message: readApiError(error, 'Unable to place this order.'),
        duration: 2200,
        color: 'danger',
      });
      await toast.present();
    } finally {
      this.checkingOut.set(false);
    }
  }
}
