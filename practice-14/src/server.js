import { once } from 'node:events';
import { createApp } from './app.js';
import { readConfig } from './config.js';
import { createPool } from './db.js';
import { createPostgresStore } from './store.js';
import { createLogger } from './logger.js';
import { createShutdown } from './lifecycle.js';

let pool;
let logger = createLogger();

try {
  const config = readConfig();
  logger = createLogger({ level: config.logLevel });
  pool = createPool(config.connectionString, logger);
  const store = createPostgresStore(pool);
  await store.ping();
  const app = createApp({
    store,
    enableDebugReset: config.enableDebugReset,
    logger,
    releaseVersion: config.releaseVersion,
  });
  const server = app.listen(config.port, config.host);
  await once(server, 'listening');
  logger.info('server_started', {
    host: config.host,
    port: config.port,
    environment: config.environment,
    version: config.releaseVersion,
  });
  const shutdown = createShutdown({ server, pool, logger });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      shutdown(signal).then(
        () => {
          process.exitCode = 0;
        },
        () => {
          process.exitCode = 1;
        },
      );
    });
  }
  server.on('error', () => {
    logger.error('server_error');
    shutdown('SERVER_ERROR')
      .finally(() => {
        process.exitCode = 1;
      })
      .catch(() => {});
  });
} catch (error) {
  logger.error('startup_failed', { portInUse: error.code === 'EADDRINUSE' });
  if (pool) {
    await pool.end().catch(() => {});
  }
  process.exitCode = 1;
}
