import { Pool } from 'pg';
export const db = { pool: new Pool({ connectionString: process.env.DATABASE_URL }), async query(sql: string, args: unknown[]) { const r = await this.pool.query(sql, args); return r.rows; } };
