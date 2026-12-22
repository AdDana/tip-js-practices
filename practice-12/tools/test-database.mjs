// Новые команды КР4 не могут случайно подготовить обычную рабочую БД.
// Этот предохранитель не заменяет проверку владельцем назначения DATABASE_URL.
export function requireTestDatabaseConfig(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();
  if (!connectionString) throw new Error('Для проверки требуется DATABASE_URL; тест БД не пропускается.');
  let url;
  let database;
  try {
    url = new URL(connectionString);
    database = decodeURIComponent(url.pathname.slice(1));
  } catch {
    throw new Error('DATABASE_URL имеет неверный формат; значение не выводится.');
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) {
    throw new Error('Требуется URL PostgreSQL.');
  }
  if (!/^[a-z][a-z0-9_]*_test$/.test(database) || env.ALLOW_TEST_DB_RESET !== 'true') {
    throw new Error('Разрешена только своя отдельная база *_test при ALLOW_TEST_DB_RESET=true.');
  }
  return { connectionString, database };
}

export async function assertCurrentTestDatabase(client, expectedDatabase) {
  const result = await client.query('SELECT current_database() AS database');
  if (result.rows[0]?.database !== expectedDatabase) {
    throw new Error('Подключение установлено не к указанной тестовой базе.');
  }
}
