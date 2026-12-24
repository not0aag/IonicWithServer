import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { closeDb, createTestContext, login } from './helpers.js';

describe('auth', () => {
  const ctx = createTestContext();

  afterAll(() => {
    closeDb(ctx.db);
  });

  it('signs up a user, hashes the password, and never returns the hash', async () => {
    const response = await request(ctx.app)
      .post('/api/auth/signup')
      .send({ username: 'new_shopper', password: 'Password1' });

    expect(response.status).toBe(201);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({ username: 'new_shopper', role: 'user' });
    expect(JSON.stringify(response.body)).not.toContain('password');

    const row = ctx.db.prepare('SELECT password_hash FROM users WHERE username = ?').get('new_shopper') as {
      password_hash: string;
    };
    expect(row.password_hash).not.toBe('Password1');
    expect(row.password_hash.startsWith('$2')).toBe(true);
  });

  it('supports the original signup and login aliases', async () => {
    const signup = await request(ctx.app)
      .post('/api/signup')
      .send({ username: 'legacy_user', password: 'Password1' });
    expect(signup.status).toBe(201);

    const loginResponse = await request(ctx.app)
      .post('/api/login')
      .send({ username: 'legacy_user', password: 'Password1' });
    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.token).toEqual(expect.any(String));
    expect(loginResponse.body.message).toBe('Login successful');
  });

  it('rejects duplicate usernames and invalid credentials payloads', async () => {
    const duplicate = await request(ctx.app)
      .post('/api/auth/signup')
      .send({ username: 'admin', password: 'Admin123!' });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('CONFLICT');

    const invalid = await request(ctx.app).post('/api/auth/signup').send({ username: 'ab', password: 'short' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR');
    expect(invalid.body.error.details.length).toBeGreaterThan(0);
  });

  it('logs in seeded users and returns the current profile', async () => {
    const token = await login(ctx.app, 'shopper', 'Shopper123!');
    const me = await request(ctx.app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.username).toBe('shopper');
    expect(me.body.user.password_hash).toBeUndefined();
  });

  it('rejects bad passwords and missing tokens', async () => {
    const bad = await request(ctx.app)
      .post('/api/auth/login')
      .send({ username: 'shopper', password: 'WrongPassword' });
    expect(bad.status).toBe(401);

    const me = await request(ctx.app).get('/api/auth/me');
    expect(me.status).toBe(401);
  });
});
