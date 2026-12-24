import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';

import type { CartItem, Order } from './models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);

  checkout(items: CartItem[]): Promise<Order> {
    return firstValueFrom(
      this.http.post<Order>(`${environment.apiUrl}/api/orders`, {
        items: items.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
      }),
    );
  }

  list(): Promise<Order[]> {
    return firstValueFrom(this.http.get<Order[]>(`${environment.apiUrl}/api/orders`));
  }
}
