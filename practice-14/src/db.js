import { Pool } from 'pg';

export function createPool(connectionString, logger) {
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 3000,
    idleTimeoutMillis: 10000,
    allowExitOnIdle: true,
    statement_timeout: 5000,
    query_timeout: 5000,
  });
  pool.on('error', () => logger?.error('database_idle_connection_error'));
  return pool;
}
