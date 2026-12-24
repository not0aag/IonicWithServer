import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { closeDb, createTestContext } from './helpers.js';

describe('health and routing', () => {
  const ctx = createTestContext();

  afterEach(() => {
    // Database stays open for the suite; closed in the last assertion via process end.
  });

  it('returns a health payload', async () => {
    const response = await request(ctx.app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', service: 'harbor-market-api' });
  });

  it('serves the original root message', async () => {
    const response = await request(ctx.app).get('/');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Store API server is running');
  });

  it('returns JSON 404 for unknown routes', async () => {
    const response = await request(ctx.app).get('/api/does-not-exist');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('exposes OpenAPI docs metadata', async () => {
    const response = await request(ctx.app).get('/api/openapi.json');
    expect(response.status).toBe(200);
    expect(response.body.info.title).toBe('Harbor Market API');
    closeDb(ctx.db);
  });
});
