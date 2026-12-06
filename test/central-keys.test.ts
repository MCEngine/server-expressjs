import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { buildCentral, SECRET, type CentralStack } from './central-helpers.js';
import { parseScopes, grants } from '../src/modules/central/keys/scopes.js';
import { createWindowLimiter } from '../src/modules/central/rateLimit.js';
import { hashApiKey } from '../src/modules/central/keys/keyFormat.js';

const PLAYER = '11111111-2222-3333-4444-555555555555';

describe('central key scopes', () => {
  it('parses a comma separated list and refuses unknown families', () => {
    expect(parseScopes('mcrealm, mcmultiverse,mcrealm')).toEqual(['mcrealm', 'mcmultiverse']);
    expect(parseScopes('*')).toEqual(['*']);
    expect(() => parseScopes('')).toThrow(/at least one/);
    expect(() => parseScopes('mcrealm,nope')).toThrow(/nope/);
  });

  it('grants a family by name or by the wildcard', () => {
    expect(grants(['mcrealm'], 'mcrealm')).toBe(true);
    expect(grants(['mcrealm'], 'economy')).toBe(false);
    expect(grants(['*'], 'economy')).toBe(true);
  });
});

describe('the window limiter', () => {
  it('refuses past the limit and forgets every count when the window rolls', () => {
    const at = { value: new Date('2026-01-01T00:00:10.000Z') };
    const limiter = createWindowLimiter(2, 60_000, { now: () => at.value });
    expect(limiter.take('a')).toEqual({ allowed: true });
    expect(limiter.take('a')).toEqual({ allowed: true });
    expect(limiter.take('a')).toEqual({ allowed: false, retryAfterSeconds: 50 });
    expect(limiter.take('b')).toEqual({ allowed: true });
    at.value = new Date('2026-01-01T00:01:00.000Z');
    expect(limiter.take('a')).toEqual({ allowed: true });
  });
});

describe('central API keys', () => {
  let s: CentralStack;

  afterEach(async () => {
    await s.destroy();
  });

  const call = (key: string, path: string) => request(s.app).get(path).set('Authorization', `Bearer ${key}`);

  it('accepts the master key on every family', async () => {
    s = await buildCentral();
    await s.get('/api/mcrealm/worlds').expect(200);
    await s.get('/api/mcmultiverse/worlds').expect(200);
  });

  it('opens only the families an issued key is scoped to', async () => {
    s = await buildCentral();
    const issued = (await s.central.keys.issue('lobby-1', ['mcrealm']))!;
    expect(issued.key).toMatch(/^mcc_/);
    await call(issued.key, '/api/mcrealm/worlds').expect(200);
    const denied = await call(issued.key, '/api/mcmultiverse/worlds').expect(403);
    expect(denied.body.error.code).toBe('scope_denied');
  });

  it('stores only the hash and refuses a duplicate name', async () => {
    s = await buildCentral();
    const issued = (await s.central.keys.issue('lobby-1', ['*']))!;
    const row = await s.db.db.selectFrom('central_api_keys').selectAll().executeTakeFirstOrThrow();
    expect(row.key_hash).toBe(hashApiKey(issued.key));
    expect(JSON.stringify(row)).not.toContain(issued.key);
    expect(await s.central.keys.issue('lobby-1', ['*'])).toBeUndefined();
  });

  it('refuses a revoked key, an unknown key and a missing header', async () => {
    s = await buildCentral();
    const issued = (await s.central.keys.issue('lobby-1', ['mcrealm']))!;
    expect(await s.central.keys.revoke('lobby-1')).toBe(true);
    expect(await s.central.keys.revoke('lobby-1')).toBe(false);
    await call(issued.key, '/api/mcrealm/worlds').expect(401);
    await call('mcc_not-a-key', '/api/mcrealm/worlds').expect(401);
    await request(s.app).get('/api/mcrealm/worlds').expect(401);
  });

  it('records when a key was last used', async () => {
    s = await buildCentral();
    const issued = (await s.central.keys.issue('lobby-1', ['mcrealm']))!;
    await call(issued.key, '/api/mcrealm/worlds').expect(200);
    const [listed] = await s.central.keys.list();
    expect(listed!.last_used_at).toBe('2026-01-01T00:00:00.000Z');
  });

  it('rate limits each caller per minute', async () => {
    s = await buildCentral({ MCCENTRAL_SERVER_API_KEY: SECRET, MCCENTRAL_RATE_LIMIT_PER_MINUTE: '2' });
    await s.put(`/api/mcrealm/accounts/player/${PLAYER}`).expect(201);
    await s.get('/api/mcrealm/worlds').expect(200);
    const limited = await s.get('/api/mcrealm/worlds').expect(429);
    expect(limited.headers['retry-after']).toBe('60');
  });
});

describe('strict central bodies', () => {
  let s: CentralStack;

  afterEach(async () => {
    await s.destroy();
  });

  it('refuses a field the route does not name', async () => {
    s = await buildCentral();
    const world = 'cccccccc-3333-0000-0000-000000000003';
    await s.put(`/api/mcmultiverse/worlds/${world}`, { world_name: 'lobby', id: 'x' }).expect(400);
    await s.put(`/api/mcmultiverse/worlds/${world}`, { world_name: 'lobby' }).expect(200);
    await s
      .put(`/api/mcrealm/realm-types/global`, { display_name: 'Global', created_at: '2000-01-01' })
      .expect(400);
  });
});
