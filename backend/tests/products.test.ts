import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { closeDb, createTestContext, login } from './helpers.js';

describe('products', () => {
  const ctx = createTestContext();

  afterAll(() => {
    closeDb(ctx.db);
  });

  it('lists seeded products as an array when no paging params are sent', async () => {
    const response = await request(ctx.app).get('/api/products');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(5);
    expect(response.body[0]).toHaveProperty('imageUrl');
  });

  it('searches, filters, sorts, and paginates', async () => {
    const response = await request(ctx.app).get('/api/products').query({
      search: 'wool',
      category: 'Apparel',
      minPrice: 10,
      maxPrice: 40,
      inStock: true,
      sort: 'price',
      page: 1,
      limit: 5,
    });

    expect(response.status).toBe(200);
    expect(response.body.page).toBe(1);
    expect(response.body.limit).toBe(5);
    expect(response.body.total).toBeGreaterThan(0);
    expect(response.body.data[0].name).toContain('Beanie');
  });

  it('returns a product by id and 404 when missing', async () => {
    const list = await request(ctx.app).get('/api/products');
    const id = list.body[0].id as number;
    const found = await request(ctx.app).get(`/api/products/${id}`);
    expect(found.status).toBe(200);
    expect(found.body.id).toBe(id);

    const missing = await request(ctx.app).get('/api/products/99999');
    expect(missing.status).toBe(404);
    expect(missing.body.error.message).toBe('Product not found');
  });

  it('requires an admin to create, update, and delete products', async () => {
    const userToken = await login(ctx.app, 'shopper', 'Shopper123!');
    const adminToken = await login(ctx.app, 'admin', 'Admin123!');

    const anonymous = await request(ctx.app).post('/api/products').send({ name: 'Nope', price: 10 });
    expect(anonymous.status).toBe(401);

    const forbidden = await request(ctx.app)
      .post('/api/products')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Nope', price: 10 });
    expect(forbidden.status).toBe(403);

    const created = await request(ctx.app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Lantern',
        price: 19.5,
        description: 'A small brass lantern',
        quantity: 4,
        category: 'Outdoor',
        imageUrl: '/assets/products/lamp.svg',
      });
    expect(created.status).toBe(201);
    expect(created.body.name).toBe('Test Lantern');

    const zeroUpdate = await request(ctx.app)
      .patch(`/api/products/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ quantity: 0, price: 0 });
    expect(zeroUpdate.status).toBe(200);
    expect(zeroUpdate.body.quantity).toBe(0);
    expect(zeroUpdate.body.price).toBe(0);

    const putUpdate = await request(ctx.app)
      .put(`/api/products/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Lantern', quantity: 2 });
    expect(putUpdate.status).toBe(200);
    expect(putUpdate.body.name).toBe('Updated Lantern');
    expect(putUpdate.body.quantity).toBe(2);

    const deleted = await request(ctx.app)
      .delete(`/api/products/${created.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleted.status).toBe(200);
    expect(deleted.body.id).toBe(created.body.id);
  });

  it('rejects invalid product payloads', async () => {
    const adminToken = await login(ctx.app, 'admin', 'Admin123!');
    const invalid = await request(ctx.app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: '', price: -4, quantity: 1.5 });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('lists categories', async () => {
    const response = await request(ctx.app).get('/api/categories');
    expect(response.status).toBe(200);
    expect(response.body.some((entry: { name: string }) => entry.name === 'Audio')).toBe(true);
  });
});
