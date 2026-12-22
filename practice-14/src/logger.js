import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';

const levels = ['debug', 'info', 'warn', 'error'];
const sensitive = new Set(['password', 'authorization', 'cookie', 'connectionstring']);

// Новый объект: исходные данные не изменяются, вложенные секреты тоже скрываются.
function redact(value) {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        sensitive.has(key.toLowerCase()) ? '[REDACTED]' : redact(item),
      ]),
    );
  }
  return value;
}

export function createLogger({
  level = 'info',
  output = (line) => process.stdout.write(line),
  clock = () => new Date(),
} = {}) {
  if (!levels.includes(level)) {
    throw new TypeError('Неизвестный уровень логирования.');
  }
  return Object.fromEntries(
    levels.map((current) => [
      current,
      (event, fields = {}) => {
        if (levels.indexOf(current) < levels.indexOf(level)) {
          return;
        }
        const record = {
          ...redact(fields),
          timestamp: clock().toISOString(),
          level: current,
          event,
        };
        output(`${JSON.stringify(record)}\n`);
      },
    ]),
  );
}

export function requestLogger({
  logger,
  createRequestId = randomUUID,
  clock = () => performance.now(),
} = {}) {
  return (req, res, next) => {
    const requestId = createRequestId();
    const started = clock();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    // originalUrl сохраняет полный путь даже после входа во вложенный router.
    const path = req.originalUrl.split('?')[0];
    res.once('finish', () => {
      logger.info('http_request', {
        requestId,
        method: req.method,
        path,
        status: res.statusCode,
        durationMs: Math.max(0, clock() - started),
      });
    });
    next();
  };
}
