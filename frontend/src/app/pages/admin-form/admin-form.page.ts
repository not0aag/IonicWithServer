import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { readApiError } from '../../core/api-error';
import type { ProductDraft } from '../../core/models';
import { NetworkService } from '../../core/network.service';
import { ProductService } from '../../core/product.service';

@Component({
  selector: 'app-admin-form',
  templateUrl: './admin-form.page.html',
  imports: [
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonInput,
    IonTextarea,
    IonButton,
  ],
})
export class AdminFormPage {
  readonly id = input<string>();
  private readonly fb = inject(FormBuilder);
  private readonly productsApi = inject(ProductService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);
  readonly network = inject(NetworkService);

  readonly saving = signal(false);
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    price: [0, [Validators.required, Validators.min(0)]],
    quantity: [0, [Validators.required, Validators.min(0)]],
    category: ['General', [Validators.required]],
    imageUrl: [''],
    description: ['', [Validators.maxLength(1000)]],
  });

  constructor() {
    queueMicrotask(() => void this.load());
  }

  get isEdit(): boolean {
    return Boolean(this.id() && this.id() !== 'new');
  }

  async load(): Promise<void> {
    if (!this.isEdit) {
      return;
    }
    try {
      const product = await this.productsApi.getById(Number(this.id()));
      this.form.setValue({
        name: product.name,
        price: product.price,
        quantity: product.quantity,
        category: product.category,
        imageUrl: product.imageUrl,
        description: product.description,
      });
    } catch (error) {
      this.error.set(readApiError(error, 'Unable to load this product.'));
    }
  }

  async save(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) {
      return;
    }
    if (!this.network.online()) {
      this.error.set('Reconnect to save inventory changes.');
      return;
    }

    this.saving.set(true);
    this.error.set('');
    const draft = this.form.getRawValue() as ProductDraft;
    try {
      if (this.isEdit) {
        await this.productsApi.update(Number(this.id()), draft);
      } else {
        await this.productsApi.create(draft);
      }
      const toast = await this.toast.create({ message: 'Product saved', duration: 1400, color: 'success' });
      await toast.present();
      await this.router.navigateByUrl('/tabs/admin');
    } catch (error) {
      this.error.set(readApiError(error, 'Unable to save this product.'));
    } finally {
      this.saving.set(false);
    }
  }
}
