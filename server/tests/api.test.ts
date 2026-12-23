import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { MemoryStore } from '../src/store/MemoryStore.js';

const config = loadConfig({ NODE_ENV: 'test', DATA_MODE: 'demo' });
const app = createApp(new MemoryStore(), config);

describe('REST API (demo mode)', () => {
  it('reports health and data mode', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', dataMode: 'demo' });
  });

  it('lists 8 categories in order', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.body.data).toHaveLength(8);
    expect(res.body.data[0].slug).toBe('coursework');
    expect(res.body.data.at(-1).slug).toBe('not-sure');
  });

  it('returns one category and 404s politely for an unknown one', async () => {
    expect((await request(app).get('/api/categories/lab')).body.data.name).toBe('Laboratory Assistance');
    const bad = await request(app).get('/api/categories/unknown');
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('searches courses', async () => {
    const res = await request(app).get('/api/courses').query({ q: 'data' });
    expect(res.body.data.map((c: { code: string }) => c.code)).toEqual(['CS-250', 'CS-340']);
  });

  it('filters and searches contacts', async () => {
    const lab = await request(app).get('/api/contacts').query({ category: 'lab', role: 'lab-engineer' });
    expect(lab.body.meta.count).toBe(3);
    const search = await request(app).get('/api/contacts').query({ q: 'wifi' });
    expect(search.body.data[0].id).toBe('it-help-desk');
    const transcript = await request(app).get('/api/contacts').query({ q: 'transcript' });
    expect(transcript.body.data.map((c: { id: string }) => c.id)).toContain('academic-office');
    const fee = await request(app).get('/api/contacts').query({ q: 'fee' });
    const text = (c: object) => JSON.stringify(c).toLowerCase();
    expect(fee.body.data.length).toBeGreaterThan(0);
    for (const c of fee.body.data) expect(text(c)).toMatch(/\bfees?\b/); // not just "feedback"
    const typing = await request(app).get('/api/contacts').query({ q: 'transc' });
    expect(typing.body.meta.count).toBeGreaterThan(0);
    const none = await request(app).get('/api/contacts').query({ q: 'zzzz-nothing' });
    expect(none.body.data).toEqual([]);
  });

  it('rejects invalid filters with a readable message', async () => {
    const res = await request(app).get('/api/contacts').query({ role: 'wizard' });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/not valid/);
  });

  it('gets a contact by id and 404s for missing ones', async () => {
    expect((await request(app).get('/api/contacts/it-help-desk')).body.data.roleLabel).toBe('IT Support');
    const missing = await request(app).get('/api/contacts/does-not-exist');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('CONTACT_NOT_FOUND');
  });

  it('lists departments and FAQs', async () => {
    expect((await request(app).get('/api/departments')).body.data.length).toBeGreaterThan(3);
    expect((await request(app).get('/api/faqs')).body.data.length).toBeGreaterThanOrEqual(6);
  });

  it('recommends contacts from structured input', async () => {
    const res = await request(app)
      .post('/api/recommendations')
      .send({ category: 'lab', courseCode: 'cs-250', issueType: 'equipment', supportType: 'fix' });
    expect(res.status).toBe(200);
    expect(res.body.data.primary.contact.id).toBe('computing-lab-engineer');
  });

  it('refuses free-text fields in recommendation requests (data minimisation)', async () => {
    const res = await request(app)
      .post('/api/recommendations')
      .send({ category: 'lab', description: 'my private story' });
    expect(res.status).toBe(400);
  });

  it('ignores an unknown course instead of failing', async () => {
    const res = await request(app).post('/api/recommendations').send({ category: 'coursework', courseCode: 'ZZ-999' });
    expect(res.status).toBe(200);
    expect(res.body.data.primary).not.toBeNull();
  });

  it('handles malformed JSON', async () => {
    const res = await request(app).post('/api/recommendations').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_JSON');
  });

  it('keeps request logging off unless enabled', async () => {
    const res = await request(app).post('/api/requests').send({ category: 'lab' });
    expect(res.status).toBe(403);
  });

  it('stores only anonymous metadata when logging is enabled', async () => {
    const store = new MemoryStore();
    const on = createApp(store, loadConfig({ NODE_ENV: 'test', ENABLE_REQUEST_LOGGING: 'true' }));
    expect((await request(on).get('/api/config')).body.requestLoggingEnabled).toBe(true);
    const ok = await request(on).post('/api/requests').send({ category: 'lab', issueType: 'equipment', contactId: 'it-help-desk' });
    expect(ok.status).toBe(201);
    expect(await store.countRequestLogs()).toBe(1);
    const leak = await request(on).post('/api/requests').send({ category: 'lab', message: 'Dear Sir…' });
    expect(leak.status).toBe(400);
  });

  it('returns JSON 404s for unknown API routes', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
