import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createPool } from '../../src/db.js';
import { createPostgresStore } from '../../src/store.js';
import { requireTestDatabaseUrl } from '../../tools/test-database.js';
import { request, startServer } from '../support/http.js';

function json(value, method = 'POST') {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) };
}

test('КР5: HTTP → Express → настоящий PostgreSQL сохраняет полный CRUD', async (t) => {
  const pool = createPool(requireTestDatabaseUrl());
  const store = createPostgresStore(pool);
  let running;
  try {
    assert.equal(await store.ping(), true);
    await store.reset();
    running = await startServer(createApp({ store }));
    const { origin } = running;
    const health = await request(origin, '/api/health');
    assert.equal(health.response.status, 200);
    assert.deepEqual(health.body, { data: { status: 'ok', database: 'connected' } });

    const created = await request(
      origin,
      '/api/tasks',
      json({
        title: 'Проверка HTTP и PostgreSQL',
        priority: 'high',
        categoryId: 2,
      }),
    );
    assert.equal(created.response.status, 201);
    const task = created.body.data;
    assert.ok(Number.isInteger(task.id) && task.id > 34);
    assert.equal(task.completed, false);
    assert.equal(created.response.headers.get('location'), `/api/tasks/${task.id}`);

    // Проверяем запись независимым SQL-чтением, а не только ответом HTTP.
    const saved = await pool.query(
      'SELECT id, title, completed, priority, category_id AS "categoryId" FROM public.tasks WHERE id = $1',
      [task.id],
    );
    assert.deepEqual(saved.rows, [task]);
    assert.deepEqual((await request(origin, `/api/tasks/${task.id}`)).body.data, task);

    const updated = await request(
      origin,
      `/api/tasks/${task.id}`,
      json(
        {
          title: 'Данные действительно сохранены',
          completed: true,
        },
        'PATCH',
      ),
    );
    assert.equal(updated.response.status, 200);
    assert.deepEqual(updated.body.data, {
      ...task,
      title: 'Данные действительно сохранены',
      completed: true,
    });
    const completed = await request(origin, '/api/tasks?completed=true');
    assert.equal(completed.response.status, 200);
    assert.ok(completed.body.data.some((item) => item.id === task.id));
    const storedUpdate = await pool.query(
      'SELECT title, completed FROM public.tasks WHERE id = $1',
      [task.id],
    );
    assert.deepEqual(storedUpdate.rows, [
      { title: 'Данные действительно сохранены', completed: true },
    ]);

    const bad = await request(
      origin,
      `/api/tasks/${task.id}`,
      json(
        {
          title: 'Это название не должно сохраниться',
          categoryId: 999,
        },
        'PATCH',
      ),
    );
    assert.equal(bad.response.status, 400);
    assert.equal(bad.body.error.code, 'VALIDATION_ERROR');
    assert.deepEqual((await request(origin, `/api/tasks/${task.id}`)).body.data, updated.body.data);

    const deleted = await request(origin, `/api/tasks/${task.id}`, { method: 'DELETE' });
    assert.equal(deleted.response.status, 204);
    assert.equal(deleted.body, null);
    const missing = await request(origin, `/api/tasks/${task.id}`);
    assert.equal(missing.response.status, 404);
    assert.equal(missing.body.error.code, 'TASK_NOT_FOUND');
    assert.equal(
      (await pool.query('SELECT id FROM public.tasks WHERE id = $1', [task.id])).rowCount,
      0,
    );
    t.diagnostic(
      `Реальный HTTP CRUD: POST 201 (id=${task.id}), SQL SELECT подтвержден, PATCH 200, неверный PATCH 400, DELETE 204, GET 404.`,
    );
  } finally {
    try {
      if (running) {
        await running.close();
      }
    } finally {
      try {
        await store.reset();
        assert.equal((await store.listTasks()).length, 12);
      } finally {
        await pool.end();
      }
    }
  }
});
