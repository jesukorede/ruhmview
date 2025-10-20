import { Pool } from "pg";

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS interactions (
      id SERIAL PRIMARY KEY,
      kind TEXT,
      user_addr TEXT,
      text TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS trades (
      id SERIAL PRIMARY KEY,
      content_id TEXT,
      action TEXT,
      address TEXT,
      ts BIGINT
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS arbitrage_logs (
      id SERIAL PRIMARY KEY,
      summary JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}