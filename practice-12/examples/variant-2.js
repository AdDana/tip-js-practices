import assert from 'node:assert/strict';
import { createPool } from '../src/db.js';

const stage = process.argv[2];
if (!['prepare', 'verify'].includes(stage)) {
  throw new Error('Укажите prepare или verify. Порядок запуска описан в README.');
}
const origin = `http://127.0.0.1:${process.env.API_PORT ?? '5505'}`;
const expectedTitle = 'Проверить PostgreSQL — вариант 2';

async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(origin + path, {
    method,
    ...(body === undefined ? {} : {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
    signal: AbortSignal.timeout(6000),
  });
  const data = await response.json();
  console.log(`${method} ${path}: ${response.status}`);
  console.log(JSON.stringify(data, null, 2));
  return { status: response.status, body: data };
}

if (stage === 'prepare') {
  const initial = await request('/api/tasks?completed=true');
  assert.equal(initial.status, 200);
  assert.deepEqual(initial.body.data.map(task => task.id), [1, 10, 16, 25, 31]);
  assert.equal(initial.body.data.find(task => task.id === 16)?.title, 'Проверить учебный API',
    'Задача уже изменена. Не перезаписывайте неизвестные данные; используйте исходный учебный набор.');

  const updated = await request('/api/tasks/16', { method: 'PATCH', body: { title: expectedTitle } });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.title, expectedTitle);
  assert.equal(updated.body.data.completed, true);

  const invalid = await request('/api/tasks/16', {
    method: 'PATCH',
    body: { title: 'Это название не должно сохраниться', priority: 'urgent' },
  });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');
  const afterError = await request('/api/tasks/16');
  assert.deepEqual(afterError.body.data, updated.body.data);
  console.log('Подготовка выполнена. Теперь остановите API через Ctrl+C и запустите npm start снова.');
  console.log('После перезапуска выполните npm run variant:verify.');
} else {
  const actual = await request('/api/tasks/16');
  assert.equal(actual.status, 200);
  assert.equal(actual.body.data.title, expectedTitle);
  assert.equal(actual.body.data.completed, true);

  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) throw new Error('Не задан DATABASE_URL для прямой проверки PostgreSQL.');
  const pool = createPool(connectionString);
  try {
    const result = await pool.query(
      'SELECT id, title, completed, priority, category_id AS "categoryId" FROM public.tasks WHERE id = $1',
      [16],
    );
    assert.deepEqual(result.rows[0], actual.body.data);
    console.log('Прямой SELECT из PostgreSQL совпадает с HTTP-ответом:');
    console.log(JSON.stringify(result.rows[0], null, 2));
    console.log('PASS: новое название и completed=true сохранены. Сам перезапуск выполняется вручную между этапами.');
  } finally {
    await pool.end();
  }
}
