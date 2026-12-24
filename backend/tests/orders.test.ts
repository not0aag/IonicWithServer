import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { closeDb, createTestContext, login } from './helpers.js';

describe('orders', () => {
  const ctx = createTestContext();

  afterAll(() => {
    closeDb(ctx.db);
  });

  it('places an order, decrements stock, and lists it for the buyer', async () => {
    const token = await login(ctx.app, 'shopper', 'Shopper123!');
    const products = await request(ctx.app).get('/api/products');
    const product = products.body.find((item: { quantity: number }) => item.quantity > 1);

    const created = await request(ctx.app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ items: [{ productId: product.id, quantity: 1 }] });

    expect(created.status).toBe(201);
    expect(created.body.items).toHaveLength(1);
    expect(created.body.total).toBe(product.price);

    const refreshed = await request(ctx.app).get(`/api/products/${product.id}`);
    expect(refreshed.body.quantity).toBe(product.quantity - 1);

    const list = await request(ctx.app).get('/api/orders').set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body[0].id).toBe(created.body.id);

    const detail = await request(ctx.app)
      .get(`/api/orders/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(detail.status).toBe(200);
  });

  it('rejects checkout without auth and when stock is insufficient', async () => {
    const anonymous = await request(ctx.app).post('/api/orders').send({ items: [{ productId: 1, quantity: 1 }] });
    expect(anonymous.status).toBe(401);

    const token = await login(ctx.app, 'shopper', 'Shopper123!');
    const products = await request(ctx.app).get('/api/products');
    const outOfStock = products.body.find((item: { quantity: number }) => item.quantity === 0);
    const failed = await request(ctx.app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ items: [{ productId: outOfStock.id, quantity: 1 }] });
    expect(failed.status).toBe(409);
    expect(failed.body.error.code).toBe('INSUFFICIENT_STOCK');
  });
});
