import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';
import { requireTestDatabase } from './test-database.mjs';

const connectionString = requireTestDatabase();

const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 5000 });

try {
  const existing = (
    await pool.query(
      "SELECT to_regclass('public.tasks') AS tasks, to_regclass('public.categories') AS categories",
    )
  ).rows[0];
  if (existing.tasks && existing.categories) {
    console.log('Обе учебные таблицы уже существуют; повторная подготовка не изменяет данные.');
  } else {
    if (existing.tasks || existing.categories) {
      throw new Error('Обнаружена неполная схема. Используйте новую отдельную учебную базу.');
    }
    const schema = await readFile(new URL('../sql/01_schema.sql', import.meta.url), 'utf8');
    const seed = await readFile(new URL('../sql/02_seed.sql', import.meta.url), 'utf8');
    // max=1 гарантирует один client; один составной запрос атомарно создаёт схему и seed.
    await pool.query(`BEGIN;\n${schema}\n${seed}\nCOMMIT;`);
    console.log('Схема и исходные данные PostgreSQL подготовлены.');
  }
} finally {
  await pool.end();
}
