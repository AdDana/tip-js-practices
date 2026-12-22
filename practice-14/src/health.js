import { Router } from 'express';

export function createHealthRouter({ store, releaseVersion = '0.0.0-local' } = {}) {
  const router = Router({ caseSensitive: true });

  // Liveness: жив ли HTTP-процесс. База здесь намеренно не вызывается.
  router.get('/live', (req, res) => res.json({ status: 'ok' }));

  router.get('/ready', async (req, res) => {
    try {
      if (!(await store.ping())) {
        throw new Error('Database ping failed');
      }
      res.json({ status: 'ready', version: releaseVersion });
    } catch {
      // Клиенту не передаются строка подключения, SQLSTATE и stack trace.
      res.status(503).json({ status: 'not_ready', version: releaseVersion });
    }
  });

  // Индивидуальный вариант 2: только версия, без данных runtime и БД.
  router.get('/version', (req, res) => res.json({ version: releaseVersion }));
  return router;
}
