const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);

// Возвращает { valid, value, errors }.
// value содержит нормализованные title, priority и числовой categoryId.
export function validateTaskDraft(draft, categories) {
  const errors = {};
  const title = typeof draft?.title === "string" ? draft.title.trim() : "";
  if (!title || title.length > 100) {
    errors.title = "Введите название от 1 до 100 символов";
  }
  if (!ALLOWED_PRIORITIES.has(draft?.priority)) {
    errors.priority = "Выберите допустимый приоритет";
  }
  const rawId = draft?.categoryId;
  const categoryId = Number(rawId);
  if (rawId === "" || rawId == null || !Number.isSafeInteger(categoryId) || categoryId <= 0 ||
      !Array.isArray(categories) || !categories.some((item) => item.id === categoryId)) {
    errors.categoryId = "Выберите существующую категорию";
  }
  if (Object.keys(errors).length) return { valid: false, value: null, errors };
  return { valid: true, value: { title, priority: draft.priority, categoryId }, errors: {} };
}
