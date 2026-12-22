import assert from 'node:assert/strict';
import test from 'node:test';
import { readConfig } from '../../src/config.js';

const databaseUrl = 'postgresql://test:private-test-password@127.0.0.1:5432/tip_tasks_test';

test('readConfig читает API_HOST и отклоняет пробельное значение', () => {
  assert.equal(readConfig({ DATABASE_URL: databaseUrl }).host, '127.0.0.1');
  for (const host of ['0.0.0.0', 'localhost', '::1', 'a'.repeat(255)]) {
    assert.equal(readConfig({ DATABASE_URL: databaseUrl, API_HOST: host }).host, host);
  }
  for (const host of ['', ' ', '\tlocalhost', '127.0.0.1 ', 'bad host', 'a'.repeat(256)]) {
    assert.throws(
      () => readConfig({ DATABASE_URL: databaseUrl, API_HOST: host }),
      /API_HOST/,
      JSON.stringify(host),
    );
  }
});

test('readConfig применяет безопасные значения NODE_ENV, LOG_LEVEL и RELEASE_VERSION', () => {
  const defaults = readConfig({ DATABASE_URL: databaseUrl });
  assert.equal(defaults.environment, 'development');
  assert.equal(defaults.logLevel, 'info');
  assert.equal(defaults.releaseVersion, '0.0.0-local');
  for (const environment of ['development', 'test', 'production']) {
    assert.equal(
      readConfig({ DATABASE_URL: databaseUrl, NODE_ENV: environment }).environment,
      environment,
    );
  }
  for (const logLevel of ['debug', 'info', 'warn', 'error']) {
    assert.equal(readConfig({ DATABASE_URL: databaseUrl, LOG_LEVEL: logLevel }).logLevel, logLevel);
  }
  for (const releaseVersion of ['1.0.0', '1.0.0-rc_2', 'a'.repeat(64)]) {
    assert.equal(
      readConfig({ DATABASE_URL: databaseUrl, RELEASE_VERSION: releaseVersion }).releaseVersion,
      releaseVersion,
    );
  }
});

test('readConfig отклоняет неизвестные environment, log level и release version', () => {
  const cases = [
    ['NODE_ENV', 'prod'],
    ['NODE_ENV', 'Production'],
    ['NODE_ENV', ''],
    ['LOG_LEVEL', 'verbose'],
    ['LOG_LEVEL', 'INFO'],
    ['LOG_LEVEL', ''],
    ['RELEASE_VERSION', ''],
    ['RELEASE_VERSION', '1.0.0 with spaces'],
    ['RELEASE_VERSION', '1/0/0'],
    ['RELEASE_VERSION', 'a'.repeat(65)],
  ];
  for (const [name, value] of cases) {
    assert.throws(
      () => readConfig({ DATABASE_URL: databaseUrl, [name]: value }),
      (error) => {
        assert.match(error.message, new RegExp(name));
        assert.doesNotMatch(error.message, /private-test-password|postgresql:\/\//);
        return true;
      },
      `${name}=${JSON.stringify(value)}`,
    );
  }
});

test('readConfig запрещает ENABLE_DEBUG_RESET=true в production', () => {
  assert.throws(
    () =>
      readConfig({
        DATABASE_URL: databaseUrl,
        NODE_ENV: 'production',
        ENABLE_DEBUG_RESET: 'true',
      }),
    /ENABLE_DEBUG_RESET/,
  );
  for (const value of [undefined, 'false']) {
    const config = readConfig({
      DATABASE_URL: databaseUrl,
      NODE_ENV: 'production',
      ENABLE_DEBUG_RESET: value,
    });
    assert.equal(config.enableDebugReset, false);
  }
  assert.equal(
    readConfig({
      DATABASE_URL: databaseUrl,
      NODE_ENV: 'development',
      ENABLE_DEBUG_RESET: 'true',
    }).enableDebugReset,
    true,
  );
});

test('readConfig не изменяет переданное окружение и возвращает независимый результат', () => {
  const env = Object.freeze({
    DATABASE_URL: databaseUrl,
    API_HOST: 'localhost',
    RELEASE_VERSION: '1.0.0',
  });
  const config = readConfig(env);
  config.host = '0.0.0.0';
  assert.equal(env.API_HOST, 'localhost');
  assert.equal(readConfig(env).host, 'localhost');
});
