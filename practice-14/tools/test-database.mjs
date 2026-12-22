export function requireTestDatabase(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('Для проверки требуется DATABASE_URL отдельной учебной базы.');
  }
  const database = new URL(connectionString).pathname.slice(1);
  if (!database.endsWith('_test') || env.ALLOW_TEST_DB_RESET !== 'true') {
    throw new Error(
      'Разрешена только база *_test при ALLOW_TEST_DB_RESET=true: проверка меняет данные.',
    );
  }
  return connectionString;
}
