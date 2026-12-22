// DB-тесты вызывают reset. Им нельзя случайно передать обычную рабочую базу.
// Этот предохранитель не заменяет проверку владельцем назначения DATABASE_URL.
export function requireTestDatabaseUrl(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('Для проверки PostgreSQL требуется локальный DATABASE_URL.');
  }
  let url;
  try {
    url = new URL(connectionString);
  } catch {
    throw new Error('DATABASE_URL имеет неверный формат; значение не выводится.');
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) {
    throw new Error('DATABASE_URL должен использовать протокол postgresql.');
  }
  const database = url.pathname.slice(1);
  if (!/^[a-z][a-z0-9_]*_test$/.test(database)) {
    throw new Error('Разрешена только отдельная учебная база с именем, оканчивающимся на _test.');
  }
  if (env.ALLOW_TEST_DB_RESET !== 'true') {
    throw new Error(
      'Подтвердите тестовую базу: ALLOW_TEST_DB_RESET=true. Данные могут быть восстановлены из seed.',
    );
  }
  return connectionString;
}
