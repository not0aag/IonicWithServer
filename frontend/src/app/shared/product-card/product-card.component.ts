import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonBadge, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle } from '@ionic/angular';

import type { Product } from '../../core/models';

@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.scss'],
  imports: [CurrencyPipe, RouterLink, IonBadge, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle],
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
}
