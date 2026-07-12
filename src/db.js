const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Bootstrap: create the todos table if it doesn't exist
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      text        TEXT NOT NULL,
      completed   BOOLEAN NOT NULL DEFAULT FALSE,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at  TIMESTAMPTZ
    );
  `);
  console.log('[db] todos table ready');
}

/**
 * Thin wrapper — pass a query string + optional params array.
 * Returns the pg QueryResult.
 */
async function query(sql, params) {
  return pool.query(sql, params);
}

module.exports = { query, initDb, pool };
