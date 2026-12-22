import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createFakeStore } from '../support/fake-store.js';
import { request, startServer } from '../support/http.js';

async function withApi(options, run) {
  const running = await startServer(createApp(options));
  try {
    await run(running.origin);
  } finally {
    await running.close();
  }
}

function json(value, method = 'POST') {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
  };
}

test('health подтверждает БД и не раскрывает Express', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const { response, body } = await request(origin, '/api/health');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { data: { status: 'ok', database: 'connected' } });
    assert.equal(response.headers.get('x-powered-by'), null);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  });
});

test('GET списка применяет четыре фильтра', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const answer = await request(
      origin,
      '/api/tasks?completed=false&priority=high&categoryId=2&q=%D0%BC%D0%BE%D0%B4%D0%B5%D0%BB%D1%8C',
    );
    assert.equal(answer.response.status, 200);
    assert.deepEqual(
      answer.body.data.map((task) => task.id),
      [4],
    );
    assert.equal(answer.body.meta.total, 1);
  });
});

test('GET по id различает неверный, отсутствующий и существующий id', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    assert.equal((await request(origin, '/api/tasks/0')).response.status, 400);
    assert.equal((await request(origin, '/api/tasks/999')).response.status, 404);
    const found = await request(origin, '/api/tasks/4');
    assert.equal(found.response.status, 200);
    assert.equal(found.body.data.title, 'Подготовить модель задач');
  });
});

test('POST → PATCH → DELETE сохраняет контракт', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const created = await request(
      origin,
      '/api/tasks',
      json({ title: '  Проверить тесты  ', priority: 'high', categoryId: 2 }),
    );
    assert.equal(created.response.status, 201);
    assert.equal(created.body.data.title, 'Проверить тесты');
    assert.equal(created.response.headers.get('location'), `/api/tasks/${created.body.data.id}`);

    const updated = await request(
      origin,
      `/api/tasks/${created.body.data.id}`,
      json({ completed: true }, 'PATCH'),
    );
    assert.equal(updated.response.status, 200);
    assert.equal(updated.body.data.completed, true);
    assert.equal(updated.body.data.title, 'Проверить тесты');

    const deleted = await request(origin, `/api/tasks/${created.body.data.id}`, {
      method: 'DELETE',
    });
    assert.equal(deleted.response.status, 204);
    assert.equal(deleted.body, null);
  });
});

test('debug reset доступен только при явном включении', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    assert.equal(
      (await request(origin, '/api/debug/reset', { method: 'POST' })).response.status,
      404,
    );
  });
  await withApi({ store: createFakeStore(), enableDebugReset: true }, async (origin) => {
    const answer = await request(origin, '/api/debug/reset', { method: 'POST' });
    assert.equal(answer.response.status, 200);
    assert.deepEqual(answer.body, { data: { reset: true, total: 3 } });
  });
});

test('POST отклоняет неверный media type, пустой и сломанный JSON', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const cases = [
      [{ 'Content-Type': 'text/plain' }, '{}', 415, 'UNSUPPORTED_MEDIA_TYPE'],
      [{ 'Content-Type': 'application/json' }, '', 400, 'INVALID_JSON'],
      [{ 'Content-Type': 'application/json' }, '{"title":', 400, 'INVALID_JSON'],
      [
        { 'Content-Type': 'application/json' },
        JSON.stringify({ title: 'x'.repeat(17000) }),
        413,
        'PAYLOAD_TOO_LARGE',
      ],
    ];
    const before = (await request(origin, '/api/tasks')).body;
    for (const [headers, raw, status, code] of cases) {
      const answer = await request(origin, '/api/tasks', { method: 'POST', headers, body: raw });
      assert.equal(answer.response.status, status);
      assert.equal(answer.body.error.code, code);
      assert.match(answer.response.headers.get('content-type'), /^application\/json/);
    }
    assert.deepEqual((await request(origin, '/api/tasks')).body, before);
  });
});

test('валидация отклоняет неизвестное поле и несуществующую категорию без изменения данных', async () => {
  await withApi({ store: createFakeStore() }, async (origin) => {
    const before = (await request(origin, '/api/tasks')).body;
    for (const [path, method, value] of [
      [
        '/api/tasks',
        'POST',
        { title: 'Не создавать', priority: 'high', categoryId: 999, extra: 1 },
      ],
      ['/api/tasks/4', 'PATCH', { title: 'Не применять', categoryId: 999, extra: 1 }],
    ]) {
      const answer = await request(origin, path, json(value, method));
      assert.equal(answer.response.status, 400);
      assert.equal(answer.body.error.code, 'VALIDATION_ERROR');
      assert.deepEqual(Object.keys(answer.body.error.details).sort(), ['categoryId', 'extra']);
      assert.deepEqual((await request(origin, '/api/tasks')).body, before);
    }
  });
});

test('405 содержит Allow, а OPTIONS возвращает CORS-заголовки', async () => {
  await withApi({ store: createFakeStore(), enableDebugReset: true }, async (origin) => {
    for (const [path, allow] of [
      ['/api/health', 'GET, HEAD, OPTIONS'],
      ['/api/categories', 'GET, HEAD, OPTIONS'],
      ['/api/tasks', 'GET, HEAD, POST, OPTIONS'],
      ['/api/tasks/4', 'GET, HEAD, PATCH, DELETE, OPTIONS'],
      ['/api/debug/reset', 'POST, OPTIONS'],
    ]) {
      const answer = await request(origin, path, { method: 'PUT' });
      assert.equal(answer.response.status, 405, path);
      assert.equal(answer.response.headers.get('allow'), allow, path);
      assert.equal(answer.body.error.code, 'METHOD_NOT_ALLOWED');
    }
    const preflight = await request(origin, '/api/tasks/4', {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://127.0.0.1:5173',
        'Access-Control-Request-Method': 'PATCH',
        'Access-Control-Request-Headers': 'content-type',
      },
    });
    assert.equal(preflight.response.status, 204);
    assert.equal(preflight.body, null);
    assert.equal(preflight.response.headers.get('access-control-allow-origin'), '*');
    assert.equal(
      preflight.response.headers.get('access-control-allow-methods'),
      'GET, HEAD, POST, PATCH, DELETE, OPTIONS',
    );
    assert.equal(
      preflight.response.headers.get('access-control-allow-headers'),
      'Accept, Content-Type',
    );
    assert.equal(preflight.response.headers.get('access-control-expose-headers'), 'Location');
  });
});

test('SQLSTATE внешнего ключа и соединения переводятся в безопасные ошибки API', async () => {
  for (const [sqlState, status, publicCode] of [
    ['23503', 400, 'VALIDATION_ERROR'],
    ['08006', 503, 'DATABASE_UNAVAILABLE'],
  ]) {
    const store = createFakeStore();
    store.createTask = async () => {
      throw Object.assign(new Error('database detail DO_NOT_LEAK'), { code: sqlState });
    };
    await withApi({ store }, async (origin) => {
      const answer = await request(
        origin,
        '/api/tasks',
        json({ title: 'X', priority: 'low', categoryId: 1 }),
      );
      assert.equal(answer.response.status, status);
      assert.equal(answer.body.error.code, publicCode);
      const serialized = JSON.stringify(answer.body);
      assert.equal(serialized.includes(sqlState), false);
      assert.doesNotMatch(serialized, /database detail|DO_NOT_LEAK|stack/);
      if (sqlState === '23503') {
        assert.ok(Object.hasOwn(answer.body.error.details, 'categoryId'));
      }
    });
  }
});

test('гонка удаления между requireTask и PATCH возвращает 404', async () => {
  const store = createFakeStore();
  const updateTask = store.updateTask;
  let updateCalls = 0;
  store.updateTask = async (id, changes) => {
    updateCalls += 1;
    // Маршрут уже прошел requireTask. Имитируем конкурирующее удаление
    // именно перед записью, а не заменяем весь HTTP-обработчик.
    assert.equal(await store.deleteTask(id), true);
    return updateTask(id, changes);
  };
  await withApi({ store }, async (origin) => {
    const answer = await request(
      origin,
      '/api/tasks/4',
      json({ title: 'Позднее изменение' }, 'PATCH'),
    );
    assert.equal(answer.response.status, 404);
    assert.equal(answer.body.error.code, 'TASK_NOT_FOUND');
    assert.deepEqual(answer.body.error.details, { id: 4 });
    assert.equal(updateCalls, 1);
    assert.equal((await request(origin, '/api/tasks/4')).response.status, 404);
  });
});

test('Вариант 2: повторный completed и неизвестный query не доходят до store', async () => {
  const store = createFakeStore();
  const listTasks = store.listTasks;
  let reads = 0;
  store.listTasks = async (filters) => {
    reads += 1;
    return listTasks(filters);
  };
  await withApi({ store }, async (origin) => {
    // Контроль: одиночный допустимый параметр действительно читается.
    assert.equal((await request(origin, '/api/tasks?completed=true')).response.status, 200);
    assert.equal(reads, 1);
    reads = 0;
    const queries = [
      'completed=false&completed=true',
      'completed=true&completed=false',
      'completed=true&completed=true',
      'completed=true&unknown=1',
    ];
    const observed = [];
    for (const query of queries) {
      const answer = await request(origin, `/api/tasks?${query}`);
      observed.push({ query, status: answer.response.status, code: answer.body.error?.code });
    }
    assert.deepEqual(
      observed,
      queries.map((query) => ({ query, status: 400, code: 'INVALID_QUERY' })),
    );
    assert.equal(reads, 0, 'Недопустимый query отклоняется до обращения к хранилищу.');
  });
});
