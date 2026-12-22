export function createShutdown({ server, pool, logger, timeoutMs = 10000 } = {}) {
  let pending;
  let poolClosing;
  const closePool = () => {
    poolClosing ??= Promise.resolve().then(() => pool.end());
    return poolClosing;
  };

  // Не async: повторный вызов должен вернуть именно тот же Promise.
  return function shutdown(signal) {
    if (pending) {
      return pending;
    }
    logger.info('shutdown_started', { signal });
    let timer;
    const cleanup = async () => {
      try {
        await new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
      } finally {
        await closePool();
      }
    };
    const deadline = new Promise((resolve, reject) => {
      timer = setTimeout(() => {
        server.closeAllConnections?.();
        closePool().catch(() => {});
        reject(Object.assign(new Error('Shutdown timeout'), { code: 'SHUTDOWN_TIMEOUT' }));
      }, timeoutMs);
    });
    pending = Promise.race([cleanup(), deadline])
      .then(() => {
        logger.info('shutdown_complete', { signal });
      })
      .catch((error) => {
        logger.error('shutdown_failed', { signal, timeout: error.code === 'SHUTDOWN_TIMEOUT' });
        throw error;
      })
      .finally(() => clearTimeout(timer));
    return pending;
  };
}
