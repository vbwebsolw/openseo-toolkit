import test from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';

test('creates and retrieves an analysis', async () => {
  const app = buildApp();
  try {
    const response = await app.inject({ method: 'POST', url: '/analyses', payload: { title: 'Example page title', description: '', h1: ['Example'] } });
    assert.equal(response.statusCode, 201);
    const record = response.json();
    assert.equal(record.analysis.score, 50);
    const retrieved = await app.inject({ method: 'GET', url: `/analyses/${record.id}` });
    assert.deepEqual(retrieved.json(), record);
  } finally { await app.close(); }
});

test('rejects invalid input and reports missing records', async () => {
  const app = buildApp();
  try {
    assert.equal((await app.inject({ method: 'POST', url: '/analyses', payload: { title: 'x' } })).statusCode, 400);
    assert.equal((await app.inject({ method: 'GET', url: '/analyses/00000000-0000-0000-0000-000000000000' })).statusCode, 404);
    assert.equal((await app.inject({ method: 'GET', url: '/health' })).statusCode, 200);
  } finally { await app.close(); }
});
