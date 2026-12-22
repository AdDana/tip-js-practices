import { Router } from 'express';
import { ApiError } from './errors.js';
import { parsePositiveId, parseFilters, validateTaskDraft } from './validation.js';

export function createRouter(store, { allowTaskCreation = false } = {}) {
  const router = Router({ caseSensitive: true });
  router.get('/health', (req, res) => res.json({ data: { status: 'ok' } }));

  router.get('/categories', (req, res) => {
    const categories = store.listCategories();
    res.json({ data: categories, meta: { total: categories.length } });
  });

  router.get('/tasks', (req, res) => {
    // URL разбирает адрес. Сетевой запрос к localhost здесь не выполняется.
    const url = new URL(req.originalUrl, 'http://localhost');
    const filters = parseFilters(url.searchParams);
    const tasks = store.listTasks(filters);
    res.json({ data: tasks, meta: { total: tasks.length, filters } });
  });

  router.get('/tasks/:id', (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) {
      throw new ApiError(400, 'INVALID_ID', 'Некорректный идентификатор задачи.');
    }

    const task = store.getTask(id);
    if (task === null) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });
    }

    res.json({ data: task });
  });

  // КР3 требует проверку POST. В обычном режиме ПР9 этот маршрут выключен.
  if (allowTaskCreation) {
    router.post('/tasks', (req, res) => {
      const result = validateTaskDraft(req.body, store.listCategories());
      if (!result.ok) {
        return res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Некорректные данные задачи.',
            details: result.errors,
          },
        });
      }

      const task = store.createTask(result.value);
      res.location(`/api/tasks/${task.id}`).status(201).json({ data: task });
    });
  }

  // Эти пути существуют, но изменять данные в ПР9 ещё нельзя.
  // Ставим обработчик ПОСЛЕ GET: иначе он перехватил бы обычное чтение.
  router.all(['/health', '/categories', '/tasks', '/tasks/:id'], (req, res, next) => {
    const methods = allowTaskCreation && /^\/tasks\/?$/.test(req.path)
      ? 'GET, HEAD, OPTIONS, POST'
      : 'GET, HEAD, OPTIONS';
    res.set('Allow', methods);
    next(new ApiError(405, 'METHOD_NOT_ALLOWED', `Разрешены методы: ${methods}.`));
  });

  return router;
}

