import assert from 'node:assert/strict';
import test from 'node:test';
import { readConfig } from '../../src/config.js';

test('readConfig читает полную корректную конфигурацию', () => {
  const config = readConfig({
    API_PORT: '5513',
    DATABASE_URL: 'postgresql://user:password@127.0.0.1:5432/test',
    ENABLE_DEBUG_RESET: 'true',
  });
  assert.deepEqual(config, {
    port: 5513,
    connectionString: 'postgresql://user:password@127.0.0.1:5432/test',
    enableDebugReset: true,
  });
});

test('readConfig использует безопасные значения по умолчанию', () => {
  const config = readConfig({ DATABASE_URL: 'postgresql://example' });
  assert.equal(config.port, 5505);
  assert.equal(config.enableDebugReset, false);
});

test('readConfig отклоняет отсутствие DATABASE_URL и строку из пробелов', () => {
  for (const env of [{}, { DATABASE_URL: '' }, { DATABASE_URL: '   ' }]) {
    assert.throws(() => readConfig(env), /Не задан DATABASE_URL/);
  }
  assert.equal(
    readConfig({ DATABASE_URL: '  postgresql://example  ' }).connectionString,
    'postgresql://example',
  );
});

test('readConfig отклоняет порт вне диапазона и нечисловой порт', () => {
  const DATABASE_URL = 'postgresql://user:DO_NOT_PRINT@127.0.0.1/test';
  for (const API_PORT of ['', 'abc', '1.5', '-1', '1023', '65536', ' 5505 ']) {
    assert.throws(
      () => readConfig({ DATABASE_URL, API_PORT }),
      (error) => {
        assert.match(error.message, /API_PORT/);
        assert.doesNotMatch(error.message, /DO_NOT_PRINT|postgresql:\/\//);
        return true;
      },
      `API_PORT=${JSON.stringify(API_PORT)}`,
    );
  }
  for (const API_PORT of ['1024', '65535']) {
    assert.equal(readConfig({ DATABASE_URL, API_PORT }).port, Number(API_PORT));
  }
});

test('readConfig принимает только true или false для ENABLE_DEBUG_RESET', () => {
  for (const [ENABLE_DEBUG_RESET, expected] of [
    ['true', true],
    ['false', false],
  ]) {
    const config = readConfig({ DATABASE_URL: 'postgresql://example', ENABLE_DEBUG_RESET });
    assert.equal(config.enableDebugReset, expected);
  }
  for (const ENABLE_DEBUG_RESET of ['', 'TRUE', 'False', '1', '0', ' true ', true]) {
    assert.throws(
      () => readConfig({ DATABASE_URL: 'postgresql://example', ENABLE_DEBUG_RESET }),
      /ENABLE_DEBUG_RESET должен быть true или false/,
      String(ENABLE_DEBUG_RESET),
    );
  }
});
