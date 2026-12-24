import { TestBed } from '@angular/core/testing';

import { CartService } from './cart.service';
import type { Product } from './models';
import { StorageService } from './storage.service';

const product: Product = {
  id: 1,
  name: 'Canvas Tote',
  price: 28,
  description: 'Tote',
  quantity: 5,
  category: 'Accessories',
  imageUrl: '/assets/products/tote.svg',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
};

describe('CartService', () => {
  let cart: CartService;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [StorageService, CartService],
    });
    cart = TestBed.inject(CartService);
    await cart.restore();
  });

  it('adds items, updates quantity, and computes totals', async () => {
    await cart.add(product, 2);
    expect(cart.count()).toBe(2);
    expect(cart.total()).toBe(56);

    await cart.setQuantity(1, 3);
    expect(cart.count()).toBe(3);

    await cart.remove(1);
    expect(cart.items()).toEqual([]);
  });

  it('persists the cart across restore', async () => {
    await cart.add(product, 1);
    const restored = TestBed.inject(CartService);
    restored['restored'] = false;
    await restored.restore();
    expect(restored.count()).toBe(1);
  });
});
