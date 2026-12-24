import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth.service';
import type { Order, ThemePreference } from '../../core/models';
import { OrderService } from '../../core/order.service';
import { ThemeService } from '../../core/theme.service';

@Component({
  selector: 'app-account',
  templateUrl: './account.page.html',
  styleUrls: ['./account.page.scss'],
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonButton,
  ],
})
export class AccountPage {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  private readonly ordersApi = inject(OrderService);

  readonly apiUrl = environment.apiUrl;
  readonly orders = signal<Order[]>([]);

  constructor() {
    void this.loadOrders();
  }

  async ionViewWillEnter(): Promise<void> {
    await this.loadOrders();
  }

  async setTheme(preference: ThemePreference): Promise<void> {
    await this.theme.setPreference(preference);
  }

  async logout(): Promise<void> {
    await this.auth.logout();
  }

  private async loadOrders(): Promise<void> {
    if (!this.auth.isAuthenticated()) {
      this.orders.set([]);
      return;
    }
    try {
      this.orders.set(await this.ordersApi.list());
    } catch {
      this.orders.set([]);
    }
  }
}
