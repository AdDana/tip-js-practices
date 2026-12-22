import assert from 'node:assert/strict';
import { createPool } from '../src/db.js';
import { requireTestDatabaseUrl } from './test-database.js';

// Только отдельная учебная БД. Изменяем одну существующую строку внутри
// незавершенной транзакции: INSERT и сброс счетчика identity не используются.
const pool = createPool(requireTestDatabaseUrl());
let client;
let transactionOpen = false;
try {
  client = await pool.connect();
  await client.query('BEGIN');
  transactionOpen = true;
  const selected = await client.query(
    'SELECT id, title, completed, priority, category_id FROM public.tasks ORDER BY id LIMIT 1 FOR UPDATE',
  );
  const before = selected.rows[0];
  assert.ok(before, 'Перед демонстрацией загрузите исходный набор в тестовую базу.');
  console.log(`BEGIN: задача ${before.id}, исходное название: ${before.title}`);
  const changed = await client.query(
    'UPDATE public.tasks SET title = $1 WHERE id = $2 RETURNING title',
    ['Временное изменение: должно откатиться', before.id],
  );
  assert.equal(changed.rows[0].title, 'Временное изменение: должно откатиться');
  console.log(`Внутри транзакции: ${changed.rows[0].title}`);

  let failedAsExpected = false;
  try {
    // Категории имеют положительные id; category_id=0 нарушает внешний ключ.
    await client.query('UPDATE public.tasks SET category_id = $1 WHERE id = $2', [0, before.id]);
  } catch (error) {
    assert.equal(error.code, '23503', 'Ожидалось нарушение внешнего ключа PostgreSQL.');
    failedAsExpected = true;
    console.log('Принудительная ошибка: 23503 — несуществующая категория.');
  }
  assert.equal(failedAsExpected, true, 'Неверная категория неожиданно принята базой.');
  await client.query('ROLLBACK');
  transactionOpen = false;
  const restored = await client.query(
    'SELECT id, title, completed, priority, category_id FROM public.tasks WHERE id = $1',
    [before.id],
  );
  assert.deepEqual(restored.rows[0], before);
  console.log(`ROLLBACK: исходная строка восстановлена; название: ${restored.rows[0].title}`);
  console.log('Проверено полное равенство исходной и итоговой строки. Изменений не сохранено.');
} finally {
  try {
    if (transactionOpen) {
      await client.query('ROLLBACK');
    }
  } finally {
    client?.release();
    await pool.end();
  }
}
console.log('client.release() и pool.end() выполнены.');
