import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { createPool } from '../src/db.js';
import { createPostgresStore } from '../src/store.js';
import { assertCurrentTestDatabase, requireTestDatabaseConfig } from '../tools/test-database.mjs';

async function snapshot(pool) {
  const categories = await pool.query('SELECT * FROM public.categories ORDER BY id');
  const tasks = await pool.query('SELECT * FROM public.tasks ORDER BY id');
  return { categories: categories.rows, tasks: tasks.rows };
}

// Нет URL/БД/схемы — ошибка, а не skip. Стандартные строки не сбрасываются.
test('КР4: PostgreSQL сохраняет UPDATE после нового подключения', async t => {
  const config = requireTestDatabaseConfig();
  const token = randomUUID();
  const categoryName = `КР4 fixture ${token}`;
  const title = `КР4 persistence ${token}`;
  let writePool = createPool(config.connectionString);
  let readPool;
  let baseline;
  let categoryId;
  let taskId;

  try {
    await assertCurrentTestDatabase(writePool, config.database);
    baseline = await snapshot(writePool);
    const category = await writePool.query(
      'INSERT INTO public.categories (name) VALUES ($1) RETURNING id', [categoryName],
    );
    categoryId = category.rows[0].id;
    const writePid = (await writePool.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
    const store = createPostgresStore(writePool);

    const created = await store.createTask({ title, priority: 'high', categoryId });
    taskId = created.id;
    assert.equal(created.completed, false);
    const updated = await store.updateTask(taskId, { completed: true });
    assert.deepEqual(updated, { ...created, completed: true });
    await writePool.end();
    writePool = null;

    // Новое подключение читает сохранённую строку из PostgreSQL.
    readPool = createPool(config.connectionString);
    await assertCurrentTestDatabase(readPool, config.database);
    const readPid = (await readPool.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
    assert.notEqual(readPid, writePid);
    const restored = await createPostgresStore(readPool).getTask(taskId);
    assert.deepEqual(restored, updated);
    const direct = await readPool.query(
      'SELECT id, title, completed, category_id FROM public.tasks WHERE id = $1', [taskId],
    );
    assert.deepEqual(direct.rows, [{ id: taskId, title, completed: true, category_id: categoryId }]);
    t.diagnostic(`БД ${config.database}; task=${taskId}; backend ${writePid} → ${readPid}; Store и SQL: completed=true.`);
  } finally {
    const cleanupPool = readPool ?? writePool ?? createPool(config.connectionString);
    try {
      if (taskId !== undefined) {
        await cleanupPool.query(
          'DELETE FROM public.tasks WHERE id = $1 AND category_id = $2 AND title = $3',
          [taskId, categoryId, title],
        );
      }
      if (categoryId !== undefined) {
        await cleanupPool.query('DELETE FROM public.categories WHERE id = $1 AND name = $2', [categoryId, categoryName]);
      }
      if (baseline) {
        assert.deepEqual(await snapshot(cleanupPool), baseline);
        t.diagnostic('Очищены только свои fixture; исходные строки не изменены.');
      }
    } finally {
      await cleanupPool.end();
      if (writePool && writePool !== cleanupPool) await writePool.end();
    }
  }
});
