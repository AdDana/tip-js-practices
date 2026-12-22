import { readFile } from 'node:fs/promises';
import { createPool } from '../src/db.js';
import { assertCurrentTestDatabase, requireTestDatabaseConfig } from './test-database.mjs';

const config = requireTestDatabaseConfig();
const pool = createPool(config.connectionString);
let client;
let transaction = false;
try {
  client = await pool.connect();
  await assertCurrentTestDatabase(client, config.database);
  await client.query('BEGIN');
  transaction = true;
  await client.query("SELECT pg_advisory_xact_lock(hashtext('kr4-pr12:prepare-db'))");
  const existing = await client.query(`
    SELECT c.relname
    FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname NOT LIKE 'pg_%' AND n.nspname <> 'information_schema'
      AND c.relkind IN ('r', 'p', 'v', 'm', 'S', 'f')
    LIMIT 1
  `);
  if (existing.rowCount > 0) {
    throw new Error('База не пуста: подготовка отменена, существующие таблицы не изменены.');
  }
  const schema = await readFile(new URL('../sql/01_schema.sql', import.meta.url), 'utf8');
  const seed = await readFile(new URL('../sql/02_seed.sql', import.meta.url), 'utf8');
  await client.query(schema);
  await client.query(seed);
  await client.query('COMMIT');
  transaction = false;
  console.log('Подготовлена отдельная PostgreSQL-база: 3 категории, 12 задач.');
  console.log('DROP, TRUNCATE и удаление существующих таблиц не выполнялись.');
} catch (error) {
  if (client && transaction) await client.query('ROLLBACK');
  console.error(`Подготовка не выполнена: ${error.message}`);
  process.exitCode = 1;
} finally {
  client?.release();
  await pool.end();
}
