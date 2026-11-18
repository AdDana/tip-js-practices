const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);

// Чистая проверка данных формы. DOM и показ сообщений выполняются в main.js.
// draft: { id, title, priority }; editingId: null либо id редактируемой задачи.
export function validateTaskDraft(draft, tasks, editingId = null) {
  const errors = {};
  const rawId = editingId === null ? draft.id : editingId;
  const normalizedId = typeof rawId === "string" ? rawId.trim() : rawId;
  const id = Number(normalizedId);
  if (
    normalizedId === "" || normalizedId === null ||
    (typeof normalizedId === "string" && !/^\d+$/.test(normalizedId)) ||
    !Number.isSafeInteger(id) || id <= 0
  ) {
    errors.id = "Введите положительный целый id";
  } else if (editingId === null && tasks.some((task) => task.id === id)) {
    errors.id = "Такой id уже используется";
  } else if (editingId !== null && !tasks.some((task) => task.id === id)) {
    errors.id = "Редактируемая задача не найдена";
  }
  const title = typeof draft.title === "string" ? draft.title.trim() : "";
  if (!title || title.length > 100) {
    errors.title = "Название должно содержать от 1 до 100 символов";
  }
  if (!ALLOWED_PRIORITIES.has(draft.priority)) {
    errors.priority = "Выберите low, medium или high";
  }
  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, value: { id, title, priority: draft.priority } };
}
