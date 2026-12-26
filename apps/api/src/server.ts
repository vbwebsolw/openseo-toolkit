import { createClient } from 'redis';
import { buildApp } from './app.js';
import { MemoryStore, PostgresStore } from './store.js';

const store = process.env.DATABASE_URL ? new PostgresStore(process.env.DATABASE_URL) : new MemoryStore();
if (store instanceof PostgresStore) await store.initialize();
const cache = process.env.REDIS_URL ? createClient({ url: process.env.REDIS_URL }) : undefined;
if (cache) {
  cache.on('error', () => console.error('Redis connection error'));
  await cache.connect();
}
const app = buildApp({ store, cache, logger: true });
const close = async () => { await app.close(); };
process.once('SIGTERM', close);
process.once('SIGINT', close);
await app.listen({ host: process.env.HOST ?? '127.0.0.1', port: Number(process.env.PORT ?? 3001) });
