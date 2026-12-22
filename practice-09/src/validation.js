import { ApiError } from './errors.js';

// В URL id приходит строкой. Проверяем всю строку, а потом переводим в число.
export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) {
    return null;
  }

  const id = Number(raw);
  if (!Number.isSafeInteger(id)) {
    return null;
  }

  return id;
}

// Отсутствие фильтра обозначаем null. Для поиска отсутствие — пустая строка.
export function parseFilters(searchParams) {
  const filters = { completed: null, priority: null, categoryId: null, q: '' };
  const allowedNames = ['completed', 'priority', 'categoryId', 'q'];

  // Сначала проверяем имена и повторения. getAll сохраняет все значения.
  for (const name of searchParams.keys()) {
    if (!allowedNames.includes(name)) {
      throw new ApiError(400, 'INVALID_QUERY', `Неизвестный параметр: ${name}.`);
    }
    if (searchParams.getAll(name).length > 1) {
      throw new ApiError(400, 'INVALID_QUERY', `Параметр ${name} не должен повторяться.`);
    }
  }

  const completed = searchParams.get('completed');
  if (completed !== null) {
    if (completed !== 'true' && completed !== 'false') {
      throw new ApiError(400, 'INVALID_QUERY', 'completed должен быть true или false.');
    }
    // Boolean('false') вернул бы true, поэтому сравниваем строку явно.
    filters.completed = completed === 'true';
  }

  const priority = searchParams.get('priority');
  if (priority !== null) {
    if (!['low', 'medium', 'high'].includes(priority)) {
      throw new ApiError(400, 'INVALID_QUERY', 'priority должен быть low, medium или high.');
    }
    filters.priority = priority;
  }

  const categoryId = searchParams.get('categoryId');
  if (categoryId !== null) {
    const id = parsePositiveId(categoryId);
    if (id === null) {
      throw new ApiError(400, 'INVALID_QUERY', 'categoryId должен быть положительным целым без ведущих нулей.');
    }
    filters.categoryId = id;
  }

  const query = searchParams.get('q');
  if (query !== null) {
    const text = query.trim();
    if (text.length > 100) {
      throw new ApiError(400, 'INVALID_QUERY', 'Поисковая строка должна быть не длиннее 100 символов.');
    }
    filters.q = text;
  }

  return filters;
}

// Для POST в режиме КР3. Доверять только проверке HTML-формы нельзя.
export function validateTaskDraft(draft, categories) {
  const errors = {};
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) {
    return { ok: false, errors: { body: 'Ожидается JSON-объект задачи.' } };
  }

  const title = typeof draft.title === 'string' ? draft.title.trim() : '';
  if (!title || title.length > 100) {
    errors.title = 'Название должно содержать от 1 до 100 символов после trim().';
  }
  if (!['low', 'medium', 'high'].includes(draft.priority)) {
    errors.priority = 'Выберите low, medium или high.';
  }
  if (!Number.isSafeInteger(draft.categoryId) || draft.categoryId <= 0 ||
      !categories.some(category => category.id === draft.categoryId)) {
    errors.categoryId = 'Укажите идентификатор существующей категории.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { title, priority: draft.priority, categoryId: draft.categoryId } };
}

