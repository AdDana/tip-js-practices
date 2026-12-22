import assert from 'node:assert/strict';
import { setImmediate as nextTurn } from 'node:timers/promises';
import test from 'node:test';
import { createShutdown } from '../../src/lifecycle.js';

function loggerDouble(records = []) {
  return {
    info: (event, fields) => records.push({ level: 'info', event, ...fields }),
    error: (event, fields) => records.push({ level: 'error', event, ...fields }),
  };
}

test('shutdown прекращает приём запросов, закрывает pool и пишет итоговый лог', async () => {
  const steps = [];
  const records = [];
  const logger = loggerDouble(records);
  const originalInfo = logger.info;
  logger.info = (event, fields) => {
    if (event === 'shutdown_complete') {
      steps.push('complete');
    }
    originalInfo(event, fields);
  };
  const shutdown = createShutdown({
    server: {
      close(callback) {
        steps.push('close');
        queueMicrotask(() => {
          steps.push('http_drained');
          callback();
        });
      },
    },
    pool: {
      async end() {
        steps.push('pool');
      },
    },
    logger,
    timeoutMs: 200,
  });
  const result = shutdown('SIGTERM');
  assert.ok(result instanceof Promise);
  await result;
  assert.deepEqual(steps, ['close', 'http_drained', 'pool', 'complete']);
  const completed = records.filter((record) => record.event === 'shutdown_complete');
  assert.equal(completed.length, 1);
  assert.equal(completed[0].signal, 'SIGTERM');
  assert.equal(completed[0].level, 'info');
});

test('повторный shutdown возвращает тот же promise и не закрывает ресурсы дважды', async () => {
  let closeCallback;
  let closeCalls = 0;
  let poolCalls = 0;
  const records = [];
  const shutdown = createShutdown({
    server: {
      close(callback) {
        closeCalls += 1;
        closeCallback = callback;
      },
    },
    pool: {
      async end() {
        poolCalls += 1;
      },
    },
    logger: loggerDouble(records),
    timeoutMs: 200,
  });
  const first = shutdown('SIGINT');
  try {
    assert.strictEqual(shutdown('SIGTERM'), first);
    await nextTurn();
    assert.equal(closeCalls, 1);
    assert.equal(poolCalls, 0);
    closeCallback();
    await first;
    assert.strictEqual(shutdown('SIGTERM'), first);
    assert.equal(closeCalls, 1);
    assert.equal(poolCalls, 1);
    assert.equal(records.filter((record) => record.event === 'shutdown_complete').length, 1);
  } finally {
    closeCallback?.();
    await first.catch(() => {});
  }
});

test('shutdown завершается ошибкой после ограниченного таймаута', { timeout: 1000 }, async () => {
  let forceCloseCalls = 0;
  const records = [];
  const shutdown = createShutdown({
    server: {
      close() {},
      closeAllConnections() {
        forceCloseCalls += 1;
      },
    },
    pool: { end: async () => {} },
    logger: loggerDouble(records),
    timeoutMs: 15,
  });
  // Двойник server не держит event loop; имитируем существующее подключение.
  const keepAlive = setTimeout(() => {}, 500);
  try {
    await assert.rejects(shutdown('SIGTERM'), (error) => error.code === 'SHUTDOWN_TIMEOUT');
    assert.equal(forceCloseCalls, 1);
    assert.equal(
      records.some((record) => record.event === 'shutdown_complete'),
      false,
    );
    assert.equal(
      records.some((record) => record.event === 'shutdown_failed'),
      true,
    );
  } finally {
    clearTimeout(keepAlive);
  }
});

test(
  'таймаут ограничивает также зависший pool.end после закрытия HTTP',
  { timeout: 1000 },
  async () => {
    let poolCalls = 0;
    const shutdown = createShutdown({
      server: { close: (callback) => callback() },
      pool: {
        end() {
          poolCalls += 1;
          return new Promise(() => {});
        },
      },
      logger: loggerDouble(),
      timeoutMs: 15,
    });
    const keepAlive = setTimeout(() => {}, 500);
    try {
      await assert.rejects(shutdown('SIGINT'), (error) => error.code === 'SHUTDOWN_TIMEOUT');
      assert.equal(poolCalls, 1);
    } finally {
      clearTimeout(keepAlive);
    }
  },
);

test('ошибка pool.end не превращается в успешное завершение', async () => {
  const expectedError = new Error('test-pool-close-failure');
  const records = [];
  const shutdown = createShutdown({
    server: { close: (callback) => callback() },
    pool: {
      async end() {
        throw expectedError;
      },
    },
    logger: loggerDouble(records),
    timeoutMs: 200,
  });
  await assert.rejects(shutdown('SIGTERM'), (error) => error === expectedError);
  assert.equal(
    records.some((record) => record.event === 'shutdown_complete'),
    false,
  );
  assert.equal(
    records.some((record) => record.event === 'shutdown_failed'),
    true,
  );
});
