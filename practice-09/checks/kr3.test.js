import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';

let server;
let base;
before(async () => {
  server = createApp({ allowTaskCreation: true }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
});

async function request(path, options = {}) {
  const response = await fetch(base + path, { ...options, signal: AbortSignal.timeout(3000) });
  const body = await response.json();
  return { response, body };
}
function post(draft) {
  return request('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
  });
}

test('КР3: GET completed=true возвращает 200 и пять выполненных задач', async () => {
  const { response, body } = await request('/tasks?completed=true');
  assert.equal(response.status, 200);
  assert.deepEqual(body.data.map(task => task.id), [1, 10, 16, 25, 31]);
  assert.equal(body.meta.total, 5);
  assert.ok(body.data.every(task => task.completed === true));
});

for (const [label, title] of [['пробелы', '   '], ['пустая строка', ''], ['не строка', 123]]) {
  test(`КР3: title — ${label}, ответ 400 и details.title`, async () => {
    const { response, body } = await post({ title, priority: 'high', categoryId: 1 });
    assert.equal(response.status, 400);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.equal(typeof body.error.details.title, 'string');
    assert.ok(body.error.details.title.length > 0);
  });
}

test('КР3: отсутствующий title даёт 400, а не создание задачи', async () => {
  const { response, body } = await post({ priority: 'high', categoryId: 1 });
  assert.equal(response.status, 400);
  assert.ok(body.error.details.title);
  const list = await request('/tasks');
  assert.equal(list.body.meta.total, 12);
});

test('КР3: пустое тело запроса даёт 400', async () => {
  const { response, body } = await request('/tasks', { method: 'POST' });
  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'VALIDATION_ERROR');
});

test('КР3: повреждённый JSON даёт 400 INVALID_JSON', async () => {
  const { response, body } = await request('/tasks', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{',
  });
  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'INVALID_JSON');
});

test('КР3: после невалидного POST сервер отвечает на health', async () => {
  await post({ title: '   ', priority: 'high', categoryId: 1 });
  const { response, body } = await request('/health');
  assert.equal(response.status, 200);
  assert.deepEqual(body, { data: { status: 'ok' } });
});

test('КР3: неверные приоритет и категория не проходят проверку', async () => {
  const { response, body } = await post({ title: 'Задача', priority: 'urgent', categoryId: 999 });
  assert.equal(response.status, 400);
  assert.ok(body.error.details.priority);
  assert.ok(body.error.details.categoryId);
});

test('КР3: POST создаёт нормализованную задачу, GET её читает', async () => {
  const { response, body } = await post({ title: '  Проверить КР3  ', priority: 'high', categoryId: 1 });
  assert.equal(response.status, 201);
  assert.equal(response.headers.get('location'), `/api/tasks/${body.data.id}`);
  assert.deepEqual(body.data, {
    id: 35, title: 'Проверить КР3', priority: 'high', categoryId: 1, completed: false,
  });
  const read = await request(`/tasks/${body.data.id}`);
  assert.equal(read.response.status, 200);
  assert.deepEqual(read.body.data, body.data);
});
