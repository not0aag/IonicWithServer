import { describe, expect, it } from 'vitest';
import { openDatabase } from '../src/db/client.js';
import { migrate } from '../src/db/migrate.js';
import { reseed, seedIfEmpty } from '../src/db/seed.js';
import { loadConfig } from '../src/config/env.js';
import { verifyToken, signToken } from '../src/utils/jwt.js';
import { AppError } from '../src/utils/errors.js';

describe('database and utilities', () => {
  it('migrates and seeds an in-memory database idempotently', () => {
    const db = openDatabase(':memory:');
    migrate(db);
    const first = seedIfEmpty(db);
    const second = seedIfEmpty(db);
    expect(first.products).toBe(second.products);
    const reset = reseed(db);
    expect(reset.users).toBe(2);
    db.close();
  });

  it('loads default config values', () => {
    const config = loadConfig({ nodeEnv: 'test' });
    expect(config.port).toBeGreaterThan(0);
    expect(config.jwtSecret.length).toBeGreaterThan(0);
  });

  it('signs and rejects tokens', () => {
    const token = signToken({ id: 1, username: 'admin', role: 'admin' }, 'secret', '1h');
    expect(verifyToken(token, 'secret').username).toBe('admin');
    expect(() => verifyToken('not-a-token', 'secret')).toThrow(AppError);
  });
});
