import { Pool } from 'pg';

export function createPool(connectionString) {
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 3000,
    idleTimeoutMillis: 10000,
    allowExitOnIdle: true,
  });
  // Не выводим строку подключения, SQL и полный текст ошибки драйвера.
  pool.on('error', () => console.error('Ошибка простаивающего подключения PostgreSQL. Проверьте доступность базы.'));
  return pool;
}
