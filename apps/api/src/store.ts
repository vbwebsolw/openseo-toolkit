import { randomUUID } from 'node:crypto';
import pg from 'pg';
import type { Analysis, PageMetadata } from '@openseo/core';

export type AnalysisRecord = { id: string; createdAt: string; page: PageMetadata; analysis: Analysis };
export interface AnalysisStore {
  save(page: PageMetadata, analysis: Analysis): Promise<AnalysisRecord>;
  get(id: string): Promise<AnalysisRecord | undefined>;
  close(): Promise<void>;
}

export class MemoryStore implements AnalysisStore {
  private records = new Map<string, AnalysisRecord>();
  async save(page: PageMetadata, analysis: Analysis): Promise<AnalysisRecord> {
    const record = { id: randomUUID(), createdAt: new Date().toISOString(), page, analysis };
    this.records.set(record.id, record);
    if (this.records.size > 1000) this.records.delete(this.records.keys().next().value!);
    return record;
  }
  async get(id: string) { return this.records.get(id); }
  async close() { this.records.clear(); }
}

export class PostgresStore implements AnalysisStore {
  private pool: InstanceType<typeof pg.Pool>;
  constructor(connectionString: string) { this.pool = new pg.Pool({ connectionString }); }
  async initialize() {
    await this.pool.query(`CREATE TABLE IF NOT EXISTS page_analyses (
      id uuid PRIMARY KEY, created_at timestamptz NOT NULL,
      page jsonb NOT NULL, analysis jsonb NOT NULL
    )`);
  }
  async save(page: PageMetadata, analysis: Analysis): Promise<AnalysisRecord> {
    const record = { id: randomUUID(), createdAt: new Date().toISOString(), page, analysis };
    await this.pool.query('INSERT INTO page_analyses (id, created_at, page, analysis) VALUES ($1, $2, $3, $4)',
      [record.id, record.createdAt, JSON.stringify(page), JSON.stringify(analysis)]);
    return record;
  }
  async get(id: string): Promise<AnalysisRecord | undefined> {
    const result = await this.pool.query('SELECT id, created_at, page, analysis FROM page_analyses WHERE id = $1', [id]);
    const row = result.rows[0];
    return row ? { id: row.id, createdAt: new Date(row.created_at).toISOString(), page: row.page, analysis: row.analysis } : undefined;
  }
  async close() { await this.pool.end(); }
}
