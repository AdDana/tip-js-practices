import { ApiError } from "./api-client.js";

const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);
const ALLOWED_FILTERS = new Set(["completed", "priority", "categoryId", "q"]);

function invalidResponse(message) {
  return new ApiError(message, { kind: "invalid-response" });
}

function isPositiveSafeInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isTask(value) {
  return Boolean(
    value
    && typeof value === "object"
    && isPositiveSafeInteger(value.id)
    && typeof value.title === "string"
    && value.title.trim().length >= 1
    && value.title.trim().length <= 100
    && typeof value.completed === "boolean"
    && ALLOWED_PRIORITIES.has(value.priority)
    && isPositiveSafeInteger(value.categoryId),
  );
}

function isCategory(value) {
  return Boolean(
    value
    && typeof value === "object"
    && isPositiveSafeInteger(value.id)
    && typeof value.name === "string"
    && value.name.trim().length >= 1
    && value.name.trim().length <= 100,
  );
}

// client — объект, созданный createApiClient.
// Контракт результата:
// getTasks(filters) -> Promise<{ tasks, meta }>
// getTaskById(id) -> Promise<task>
// getCategories() -> Promise<category[]>
// loadInitialData(filters) -> Promise<{ tasks, categories, meta }>
export function createTaskApi(client) {
  if (!client || typeof client.requestJson !== "function") {
    throw new TypeError("Нужен клиент с методом requestJson");
  }

  function normalizeFilters(filters) {
    if (!filters || typeof filters !== "object" || Array.isArray(filters)) {
      throw new TypeError("Фильтры должны быть объектом");
    }
    const normalized = {};
    for (const [key, value] of Object.entries(filters)) {
      if (!ALLOWED_FILTERS.has(key)) throw new TypeError(`Неизвестный фильтр ${key}`);
      if (key === "completed" && typeof value !== "boolean") throw new TypeError("completed — boolean");
      if (key === "priority" && !ALLOWED_PRIORITIES.has(value)) throw new TypeError("Неверный priority");
      if (key === "categoryId" && !isPositiveSafeInteger(value)) throw new TypeError("Неверный categoryId");
      if (key === "q" && (typeof value !== "string" || !value.trim() || value.trim().length > 100)) {
        throw new TypeError("Поиск должен содержать от 1 до 100 символов");
      }
      normalized[key] = key === "q" ? value.trim() : value;
    }
    return normalized;
  }

  async function getTasks(filters = {}) {
    const query = normalizeFilters(filters);
    const result = await client.requestJson("/tasks", { query });
    const tasks = result?.data;
    const meta = result?.meta;
    if (!Array.isArray(tasks) || !tasks.every(isTask) ||
        new Set(tasks.map((t) => t.id)).size !== tasks.length ||
        !meta || !Number.isSafeInteger(meta.total) || meta.total !== tasks.length ||
        !meta.filters || typeof meta.filters !== "object") {
      throw invalidResponse("Ответ списка задач не соответствует схеме");
    }
    return { tasks, meta };
  }

  async function getTaskById(id) {
    if (!isPositiveSafeInteger(id)) throw new TypeError("id должен быть положительным числом");
    const result = await client.requestJson(`/tasks/${id}`);
    if (!isTask(result?.data)) throw invalidResponse("Некорректные данные задачи");
    return result.data;
  }

  async function getCategories() {
    const result = await client.requestJson("/categories");
    const categories = result?.data;
    if (!Array.isArray(categories) || !categories.every(isCategory) ||
        new Set(categories.map((c) => c.id)).size !== categories.length) {
      throw invalidResponse("Некорректный список категорий");
    }
    return categories;
  }

  async function loadInitialData(filters = {}) {
    const [result, categories] = await Promise.all([getTasks(filters), getCategories()]);
    return { tasks: result.tasks, categories, meta: result.meta };
  }

  return { getTasks, getTaskById, getCategories, loadInitialData };
}
