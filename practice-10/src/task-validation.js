import { ApiError } from './errors.js';

const priorities = new Set(['low', 'medium', 'high']);
const createFields = new Set(['title', 'priority', 'categoryId']);
const patchFields = new Set(['title', 'priority', 'categoryId', 'completed']);

// Валидатор ничего не записывает: сначала проверяем ВСЕ поля, затем возвращаем
// новый объект. Маршрут вызовет хранилище только после успешной проверки.
export function validateTaskInput(value, { partial = false, categoryIds } = {}) {
  if (
    value === null || typeof value !== 'object' || Array.isArray(value) ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value))
  ) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', {
      body: 'Тело запроса должно быть JSON-объектом.',
    });
  }
  if (!(categoryIds instanceof Set)) {
    throw new TypeError('categoryIds должен быть Set существующих категорий.');
  }

  const allowed = partial ? patchFields : createFields;
  // Даже имя __proto__ должно остаться обычным ключом ошибки.
  const details = Object.create(null);
  const result = {};
  for (const name of Object.keys(value)) {
    if (!allowed.has(name)) details[name] = 'Неизвестное или запрещенное поле.';
  }
  if (!partial) {
    for (const name of createFields) {
      if (!Object.hasOwn(value, name)) details[name] = 'Поле обязательно.';
    }
  } else if (Object.keys(value).length === 0) {
    details.body = 'Передайте хотя бы одно поле для изменения.';
  }

  if (Object.hasOwn(value, 'title')) {
    if (typeof value.title !== 'string') {
      details.title = 'Название должно быть строкой.';
    } else {
      const title = value.title.trim();
      if (title.length < 1 || title.length > 100) {
        details.title = 'Название после удаления пробелов: от 1 до 100 символов.';
      } else {
        result.title = title;
      }
    }
  }
  if (Object.hasOwn(value, 'priority')) {
    if (!priorities.has(value.priority)) {
      details.priority = 'Приоритет: low, medium или high.';
    } else {
      result.priority = value.priority;
    }
  }
  if (Object.hasOwn(value, 'categoryId')) {
    if (!Number.isSafeInteger(value.categoryId) || value.categoryId <= 0) {
      details.categoryId = 'Категория должна быть положительным целым числом.';
    } else if (!categoryIds.has(value.categoryId)) {
      details.categoryId = 'Неизвестная категория.';
    } else {
      result.categoryId = value.categoryId;
    }
  }
  // Проверка наличия поля сохраняет корректное completed:false.
  if (partial && Object.hasOwn(value, 'completed')) {
    if (typeof value.completed !== 'boolean') {
      details.completed = 'Статус должен быть boolean, а не строкой.';
    } else {
      result.completed = value.completed;
    }
  }

  if (Object.keys(details).length > 0) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', details);
  }
  return result;
}
