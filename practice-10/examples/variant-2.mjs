// Реальный HTTP-сценарий варианта 2. Свой сервер на свободном порту,
// поэтому уже запущенный API и его пользовательские данные не затрагиваются.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';

const server = createApp().listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = `http://127.0.0.1:${server.address().port}/api`;

async function request(path, { method = 'GET', value } = {}) {
  const response = await fetch(origin + path, {
    method,
    headers: value === undefined ? {} : { 'Content-Type': 'application/json' },
    body: value === undefined ? undefined : JSON.stringify(value),
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  console.log(JSON.stringify({ method, path, request: value, status: response.status,
    location: response.headers.get('location'), body }));
  return { status: response.status, body, text };
}

try {
  assert.equal((await request('/debug/reset', { method: 'POST' })).status, 200);
  const initial = await request('/tasks?completed=true');
  assert.equal(initial.body.data.length, 5);
  const selected = initial.body.data[0];

  // PATCH только названия: completed:true должен сохраниться.
  const renamed = await request(`/tasks/${selected.id}`, {
    method: 'PATCH', value: { title: 'Выполненная задача переименована' },
  });
  assert.equal(renamed.status, 200);
  assert.deepEqual(renamed.body.data, { ...selected, title: 'Выполненная задача переименована' });
  const stillCompleted = await request('/tasks?completed=true');
  assert.equal(stillCompleted.body.data.length, 5);
  assert.ok(stillCompleted.body.data.some(task => task.id === selected.id));

  const reopened = await request(`/tasks/${selected.id}`, { method: 'PATCH', value: { completed: false } });
  assert.equal(reopened.status, 200);
  assert.equal(reopened.body.data.completed, false);
  const filtered = await request('/tasks?completed=true');
  assert.equal(filtered.body.data.length, 4);
  assert.equal(filtered.body.data.some(task => task.id === selected.id), false);

  // Неверный запрос идет напрямую, без проверки React-формы.
  const before = (await request(`/tasks/${selected.id}`)).body;
  const invalid = await request(`/tasks/${selected.id}`, {
    method: 'PATCH', value: { title: 'Нельзя сохранить частично', categoryId: 999 },
  });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error.code, 'VALIDATION_ERROR');
  assert.deepEqual((await request(`/tasks/${selected.id}`)).body, before);

  const draft = { title: 'Создано в HTTP-демонстрации', priority: 'high', categoryId: 2 };
  const first = await request('/tasks', { method: 'POST', value: draft });
  assert.equal(first.status, 201);
  const removed = await request(`/tasks/${first.body.data.id}`, { method: 'DELETE' });
  assert.equal(removed.status, 204);
  assert.equal(removed.text, '');
  const second = await request('/tasks', { method: 'POST', value: draft });
  assert.equal(second.status, 201);
  assert.ok(second.body.data.id > first.body.data.id);
  assert.equal((await request(`/tasks/${second.body.data.id}`, { method: 'DELETE' })).status, 204);

  console.log(`Вариант 2 пройден: задача ${selected.id}; выборка 5 → 5 → 4; неверный PATCH 400 без изменений; созданные id ${first.body.data.id} → ${second.body.data.id}.`);
} finally {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}
