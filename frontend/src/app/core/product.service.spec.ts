import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ProductService } from './product.service';
import { StorageService } from './storage.service';

describe('ProductService', () => {
  let products: ProductService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), StorageService, ProductService],
    });
    products = TestBed.inject(ProductService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('requests a paginated product list', async () => {
    const pending = products.list({ page: 1, limit: 8, search: 'wool', sort: 'price' });
    const req = http.expectOne(
      (request) =>
        request.url === 'http://localhost:8887/api/products' &&
        request.params.get('search') === 'wool' &&
        request.params.get('page') === '1',
    );
    req.flush({
      data: [
        {
          id: 14,
          name: 'Wool Beanie',
          price: 24,
          description: 'Warm',
          quantity: 4,
          category: 'Apparel',
          imageUrl: '/assets/products/beanie.svg',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      ],
      page: 1,
      limit: 8,
      total: 1,
    });

    const response = await pending;
    expect(response.total).toBe(1);
    expect(response.data[0]?.name).toBe('Wool Beanie');
  });

  it('loads a product by id', async () => {
    const pending = products.getById(14);
    http.expectOne('http://localhost:8887/api/products/14').flush({
      id: 14,
      name: 'Wool Beanie',
      price: 24,
      description: 'Warm',
      quantity: 4,
      category: 'Apparel',
      imageUrl: '/assets/products/beanie.svg',
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    });
    const product = await pending;
    expect(product.id).toBe(14);
  });
});
