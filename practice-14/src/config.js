function parsePort(raw) {
  if (!/^[1-9]\d*$/.test(raw)) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  return port;
}

function parseBoolean(raw, name) {
  if (raw === undefined) {
    return false;
  }
  if (raw === 'true') {
    return true;
  }
  if (raw === 'false') {
    return false;
  }
  throw new Error(`${name} должен быть true или false.`);
}

export function readConfig(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('Не задан DATABASE_URL. Создайте .env по образцу .env.example.');
  }
  const host = env.API_HOST ?? '127.0.0.1';
  if (typeof host !== 'string' || !/^\S{1,255}$/.test(host)) {
    throw new Error('API_HOST должен содержать 1–255 символов без пробелов.');
  }
  const environment = env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(environment)) {
    throw new Error('NODE_ENV: допустимы development, test и production.');
  }
  const logLevel = env.LOG_LEVEL ?? 'info';
  if (!['debug', 'info', 'warn', 'error'].includes(logLevel)) {
    throw new Error('LOG_LEVEL: допустимы debug, info, warn и error.');
  }
  const releaseVersion = env.RELEASE_VERSION ?? '0.0.0-local';
  if (typeof releaseVersion !== 'string' || !/^[A-Za-z0-9._-]{1,64}$/.test(releaseVersion)) {
    throw new Error('RELEASE_VERSION содержит недопустимое значение.');
  }
  const enableDebugReset = parseBoolean(env.ENABLE_DEBUG_RESET, 'ENABLE_DEBUG_RESET');
  if (environment === 'production' && enableDebugReset) {
    throw new Error('ENABLE_DEBUG_RESET запрещён при NODE_ENV=production.');
  }
  return {
    host,
    port: parsePort(env.API_PORT ?? '5505'),
    connectionString,
    enableDebugReset,
    environment,
    logLevel,
    releaseVersion,
  };
}
