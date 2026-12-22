import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { seedDatabase } from '../src/lib/seed.js';
import { ContactModel } from '../src/models/index.js';
import { initStore } from '../src/store/index.js';
import type { DataStore } from '../src/store/index.js';

/**
 * Exercises the real MongoDB code path using mongodb-memory-server.
 * If the MongoDB binary cannot be downloaded (offline machine), the suite is skipped
 * with a message rather than failing.
 */
let mongod: { getUri(): string; stop(): Promise<boolean> } | undefined;
let skipReason = '';
try {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  mongod = await MongoMemoryServer.create();
} catch (err) {
  skipReason = (err as Error).message;
  console.warn(`Skipping MongoDB tests: ${skipReason}`);
}

describe.skipIf(!mongod)('MongoDB mode', () => {
  let store: DataStore;
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    const config = loadConfig({ NODE_ENV: 'test', DATA_MODE: 'mongodb', MONGODB_URI: mongod!.getUri() + 'awa-test', ENABLE_REQUEST_LOGGING: 'true' });
    store = await initStore(config, () => undefined);
    await seedDatabase();
    app = createApp(store, config);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod?.stop();
  });

  it('connects in mongodb mode', () => expect(store.mode).toBe('mongodb'));

  it('serves seeded categories without Mongo internals', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.body.data).toHaveLength(8);
    expect(res.body.data[0]._id).toBeUndefined();
    expect(res.body.data[0].__v).toBeUndefined();
  });

  it('filters contacts the same way as demo mode', async () => {
    const res = await request(app).get('/api/contacts').query({ category: 'lab', role: 'lab-engineer' });
    expect(res.body.meta.count).toBe(3);
    const s = await request(app).get('/api/contacts').query({ q: 'wifi' });
    expect(s.body.data[0].id).toBe('it-help-desk');
  });

  it('produces recommendations from database data', async () => {
    const res = await request(app).post('/api/recommendations').send({ category: 'technical', issueType: 'wifi', supportType: 'fix' });
    expect(res.body.data.primary.contact.id).toBe('it-help-desk');
  });

  it('stores anonymous request logs', async () => {
    const res = await request(app).post('/api/requests').send({ category: 'exams', issueType: 'recheck' });
    expect(res.status).toBe(201);
    expect(await store.countRequestLogs()).toBe(1);
  });

  it('enforces schema validation', async () => {
    await expect(ContactModel.create({ id: 'Bad Id', name: 'x' })).rejects.toThrow();
  });
});
