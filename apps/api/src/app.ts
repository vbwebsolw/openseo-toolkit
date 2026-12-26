import Fastify from 'fastify';
import { createHash } from 'node:crypto';
import { analyzePage, type Analysis, type PageMetadata } from '@openseo/core';
import { MemoryStore, type AnalysisStore } from './store.js';

export interface AnalysisCache {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, options: { EX: number }): Promise<unknown>;
  quit(): Promise<unknown>;
}

export function buildApp(options: { store?: AnalysisStore; cache?: AnalysisCache; logger?: boolean } = {}) {
  const app = Fastify({ logger: options.logger ?? false, bodyLimit: 32_768 });
  const store = options.store ?? new MemoryStore();
  const cache = options.cache;
  app.get('/health', async () => ({ status: 'ok' }));
  app.post<{ Body: PageMetadata }>('/analyses', {
    schema: { body: {
      type: 'object', additionalProperties: false, required: ['title', 'description', 'h1'],
      properties: {
        title: { type: 'string', maxLength: 1000 },
        description: { type: 'string', maxLength: 5000 },
        h1: { type: 'array', maxItems: 50, items: { type: 'string', maxLength: 1000 } },
        canonical: { type: 'string', maxLength: 2048 }
      }
    } }
  }, async (request, reply) => {
    const page = request.body;
    const key = 'openseo:v1:' + createHash('sha256').update(JSON.stringify(page)).digest('hex');
    let analysis: Analysis | undefined;
    if (cache) {
      try {
        const cached = await cache.get(key);
        if (cached) analysis = JSON.parse(cached) as Analysis;
      } catch { request.log.warn('Analysis cache unavailable'); }
    }
    if (!analysis) {
      analysis = analyzePage(page);
      if (cache) {
        try { await cache.set(key, JSON.stringify(analysis), { EX: 300 }); }
        catch { request.log.warn('Analysis cache unavailable'); }
      }
    }
    return reply.code(201).send(await store.save(page, analysis));
  });
  app.get<{ Params: { id: string } }>('/analyses/:id', {
    schema: { params: { type: 'object', required: ['id'], properties: {
      id: { type: 'string', pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' }
    } } }
  }, async (request, reply) => {
    const record = await store.get(request.params.id);
    return record ?? reply.code(404).send({ error: 'Analysis not found' });
  });
  app.addHook('onClose', async () => { await store.close(); if (cache) await cache.quit(); });
  return app;
}
