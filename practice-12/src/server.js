import { createApp } from './app.js';
import { readConfig } from './config.js';
import { createPool } from './db.js';
import { createPostgresStore } from './store.js';

let pool;
let server;
let configured = false;
let stopping = false;

async function shutdown(signal) {
  if (stopping) return;
  stopping = true;
  console.log(`\nПолучен ${signal}. Завершение работы...`);
  if (server) await new Promise(resolve => server.close(resolve));
  if (pool) await pool.end();
}

try {
  const config = readConfig();
  configured = true;
  pool = createPool(config.connectionString);
  const store = createPostgresStore(pool);
  if (!(await store.ping())) throw new Error('Проверка соединения не подтверждена.');
  server = createApp({ store, enableDebugReset: config.enableDebugReset }).listen(
    config.port,
    '127.0.0.1',
    () => {
      console.log(`API ПР12: http://127.0.0.1:${config.port}/api`);
      console.log('Хранилище: PostgreSQL. Остановка: Ctrl+C.');
    },
  );
  server.on('error', async error => {
    console.error(error.code === 'EADDRINUSE' ? `Порт ${config.port} занят.` : 'Не удалось запустить HTTP-сервер.');
    process.exitCode = 1;
    await pool.end().catch(() => {});
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => shutdown(signal).then(() => process.exit(0)).catch(() => {
      console.error('Не удалось корректно завершить соединения.');
      process.exit(1);
    }));
  }
} catch (error) {
  console.error(configured
    ? 'API не запущен: проверьте доступность PostgreSQL и настройки подключения в .env.'
    : `API не запущен: ${error.message}`);
  if (pool) await pool.end().catch(() => {});
  process.exitCode = 1;
}
