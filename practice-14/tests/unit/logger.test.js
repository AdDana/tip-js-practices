import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import test from 'node:test';
import { createLogger, requestLogger } from '../../src/logger.js';

function responseDouble(statusCode = 200) {
  const response = new EventEmitter();
  const headers = new Map();
  response.statusCode = statusCode;
  response.setHeader = (name, value) => headers.set(name.toLowerCase(), value);
  response.getHeader = (name) => headers.get(name.toLowerCase());
  return response;
}

test('logger пишет одну JSON-запись с обязательными полями', () => {
  const lines = [];
  const logger = createLogger({
    level: 'info',
    output: (line) => lines.push(line),
    clock: () => new Date('2026-01-02T03:04:05.000Z'),
  });
  logger.info('server_started', { port: 5505, note: 'one\ntwo' });
  assert.equal(lines.length, 1);
  assert.equal(typeof lines[0], 'string');
  assert.ok(lines[0].endsWith('\n'));
  assert.equal(lines[0].slice(0, -1).includes('\n'), false);
  assert.deepEqual(JSON.parse(lines[0]), {
    timestamp: '2026-01-02T03:04:05.000Z',
    level: 'info',
    event: 'server_started',
    port: 5505,
    note: 'one\ntwo',
  });
});

test('logger отбрасывает события ниже настроенного уровня', () => {
  const levels = ['debug', 'info', 'warn', 'error'];
  for (const [index, threshold] of levels.entries()) {
    const lines = [];
    const logger = createLogger({ level: threshold, output: (line) => lines.push(line) });
    for (const level of levels) {
      logger[level](`event_${level}`);
    }
    const records = lines.map((line) => JSON.parse(line));
    assert.deepEqual(
      records.map((record) => record.level),
      levels.slice(index),
      threshold,
    );
    assert.deepEqual(
      records.map((record) => record.event),
      levels.slice(index).map((level) => `event_${level}`),
    );
  }
});

test('logger скрывает password, authorization, cookie и connectionString', () => {
  const lines = [];
  const fields = {
    Password: 'top-secret-password',
    safe: 'visible',
    nested: {
      AUTHORIZATION: 'Bearer test-secret-token',
      items: [{ CoOkIe: 'private-test-cookie' }, { connectionSTRING: 'private-test-url' }],
    },
  };
  const before = structuredClone(fields);
  const logger = createLogger({ output: (line) => lines.push(line) });
  logger.info('diagnostic', fields);
  const record = JSON.parse(lines[0]);
  assert.equal(record.Password, '[REDACTED]');
  assert.equal(record.safe, 'visible');
  assert.equal(record.nested.AUTHORIZATION, '[REDACTED]');
  assert.equal(record.nested.items[0].CoOkIe, '[REDACTED]');
  assert.equal(record.nested.items[1].connectionSTRING, '[REDACTED]');
  assert.doesNotMatch(lines[0], /top-secret|test-secret|private-test/);
  assert.deepEqual(fields, before, 'логирование не должно менять входной объект');
});

test('requestLogger возвращает X-Request-Id и фиксирует метод, путь, статус и durationMs', () => {
  const records = [];
  const ticks = [100, 112.5];
  const middleware = requestLogger({
    logger: { info: (event, fields) => records.push({ event, ...fields }) },
    createRequestId: () => 'server-created-request-id',
    clock: () => ticks.shift(),
  });
  const req = {
    method: 'GET',
    originalUrl: '/api/tasks?q=private-query&completed=false',
    url: '/api/tasks?q=private-query&completed=false',
    path: '/api/tasks',
    headers: { 'x-request-id': 'untrusted-client-id' },
  };
  const res = responseDouble();
  let nextCalls = 0;
  middleware(req, res, () => {
    nextCalls += 1;
  });
  assert.equal(nextCalls, 1);
  assert.equal(res.getHeader('X-Request-Id'), 'server-created-request-id');
  assert.equal(records.length, 0, 'результат записывается только после завершения ответа');
  res.statusCode = 404;
  res.emit('finish');
  res.emit('finish');
  assert.deepEqual(records, [
    {
      event: 'http_request',
      requestId: 'server-created-request-id',
      method: 'GET',
      path: '/api/tasks',
      status: 404,
      durationMs: 12.5,
    },
  ]);
  assert.doesNotMatch(JSON.stringify(records), /private-query|untrusted-client-id/);
});

test('requestLogger по умолчанию создаёт серверный UUID, а не использует клиентский заголовок', () => {
  const middleware = requestLogger({ logger: { info: () => {} } });
  const res = responseDouble();
  middleware(
    { method: 'HEAD', originalUrl: '/health/live', headers: { 'x-request-id': 'client-value' } },
    res,
    () => {},
  );
  const requestId = res.getHeader('X-Request-Id');
  assert.match(requestId, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.notEqual(requestId, 'client-value');
  res.emit('finish');
});
