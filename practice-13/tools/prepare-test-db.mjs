import { readFile } from 'node:fs/promises';
import { createPool } from '../src/db.js';
import { requireTestDatabaseUrl } from './test-database.js';

const pool = createPool(requireTestDatabaseUrl());
let client;
try {
  client = await pool.connect();
  const existing = await client.query(
    "SELECT to_regclass('public.tasks') AS tasks, to_regclass('public.categories') AS categories",
  );
  if (existing.rows[0].tasks || existing.rows[0].categories) {
    throw new Error(
      'Таблицы уже существуют. db:prepare работает только с новой пустой учебной базой.',
    );
  }
  const schema = await readFile(new URL('../sql/01_schema.sql', import.meta.url), 'utf8');
  const seed = await readFile(new URL('../sql/02_seed.sql', import.meta.url), 'utf8');
  await client.query('BEGIN');
  try {
    await client.query(schema);
    await client.query(seed);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
  console.log('Подготовлена отдельная PostgreSQL-база: 3 категории, 12 задач.');
} finally {
  client?.release();
  await pool.end();
}
