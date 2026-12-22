import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { request, startServer } from '../support/http.js';

const releaseVersion = '1.0.0';
const silentLogger = { info: () => {}, debug: () => {}, warn: () => {}, error: () => {} };

async function withHealthServer(ping, run) {
  const app = createApp({ store: { ping }, releaseVersion, logger: silentLogger });
  const server = await startServer(app);
  try {
    await run(server.origin);
  } finally {
    await server.close();
  }
}

test('GET /health/live отвечает 200 без обращения к PostgreSQL', async () => {
  let calls = 0;
  await withHealthServer(
    async () => {
      calls += 1;
      throw new Error('liveness не должен вызывать ping');
    },
    async (origin) => {
      const { response, body } = await request(origin, '/health/live');
      assert.equal(response.status, 200);
      assert.deepEqual(body, { status: 'ok' });
      assert.equal(calls, 0);
    },
  );
});

test('GET /health/ready отвечает 200 и сообщает версию при доступной базе', async () => {
  let calls = 0;
  await withHealthServer(
    async () => {
      calls += 1;
      return true;
    },
    async (origin) => {
      const { response, body } = await request(origin, '/health/ready');
      assert.equal(response.status, 200);
      assert.deepEqual(body, { status: 'ready', version: releaseVersion });
      assert.equal(calls, 1);
    },
  );
});

test('GET /health/ready отвечает 503 без внутренних деталей при отказе базы', async () => {
  let calls = 0;
  await withHealthServer(
    async () => {
      calls += 1;
      throw Object.assign(new Error('driver-private-message'), {
        code: '08006',
        detail: 'private-test-database-password',
      });
    },
    async (origin) => {
      const { response, body } = await request(origin, '/health/ready');
      assert.equal(response.status, 503);
      assert.deepEqual(body, { status: 'not_ready', version: releaseVersion });
      assert.doesNotMatch(JSON.stringify(body), /08006|driver-private|private-test|stack|detail/);
      assert.equal(calls, 1);
    },
  );
});

test('GET /health/ready считает false от ping неготовностью, а не успехом', async () => {
  await withHealthServer(
    async () => false,
    async (origin) => {
      const { response, body } = await request(origin, '/health/ready');
      assert.equal(response.status, 503);
      assert.deepEqual(body, { status: 'not_ready', version: releaseVersion });
    },
  );
});

test('вариант 2: GET /health/version раскрывает только версию и не обращается к БД', async () => {
  let calls = 0;
  await withHealthServer(
    async () => {
      calls += 1;
      throw new Error('version не должен вызывать ping');
    },
    async (origin) => {
      const { response, body } = await request(origin, '/health/version');
      assert.equal(response.status, 200);
      assert.deepEqual(body, { version: releaseVersion });
      assert.equal(calls, 0);
    },
  );
});

test('readiness восстанавливается после БД, пока liveness остаётся доступным', async () => {
  let available = false;
  let pingCalls = 0;
  await withHealthServer(
    async () => {
      pingCalls += 1;
      return available;
    },
    async (origin) => {
      const down = await request(origin, '/health/ready');
      assert.equal(down.response.status, 503);
      assert.deepEqual(down.body, { status: 'not_ready', version: releaseVersion });
      assert.equal((await request(origin, '/health/live')).response.status, 200);
      available = true;
      const ready = await request(origin, '/health/ready');
      assert.equal(ready.response.status, 200);
      assert.deepEqual(ready.body, { status: 'ready', version: releaseVersion });
      assert.equal((await request(origin, '/health/live')).response.status, 200);
      assert.equal(pingCalls, 2);
    },
  );
});
