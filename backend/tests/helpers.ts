import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';
import { openDatabase, type SqliteDatabase } from '../src/db/client.js';
import { migrate } from '../src/db/migrate.js';
import { seedIfEmpty } from '../src/db/seed.js';

export function createTestContext() {
  const db = openDatabase(':memory:');
  migrate(db);
  seedIfEmpty(db);
  const config = loadConfig({
    nodeEnv: 'test',
    dbFile: ':memory:',
    jwtSecret: 'test-secret',
    logLevel: 'silent',
    corsOrigins: ['http://localhost:8100'],
  });
  const app = createApp({ db, config });
  return { app, db, config };
}

export async function login(app: ReturnType<typeof createApp>, username: string, password: string) {
  const response = await request(app).post('/api/auth/login').send({ username, password });
  return response.body.token as string;
}

export function closeDb(db: SqliteDatabase) {
  db.close();
}
