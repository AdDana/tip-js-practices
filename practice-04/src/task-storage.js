export const STORAGE_VERSION = 1;

// Все функции принимают объект storage явно, чтобы их можно было проверить
// без обращения к глобальному window.localStorage.

export function isValidTaskList(value) {
  if (!Array.isArray(value)) return false;
  const ids = new Set();
  for (const task of value) {
    if (!task || typeof task !== "object" ||
        !Number.isSafeInteger(task.id) || task.id <= 0 || ids.has(task.id) ||
        typeof task.title !== "string" || !task.title.trim() ||
        task.title !== task.title.trim() || task.title.length > 100 ||
        typeof task.completed !== "boolean" ||
        !["low", "medium", "high"].includes(task.priority)) return false;
    ids.add(task.id);
  }
  return true;
}

export function loadTasks(storage, key, fallbackTasks) {
  const clone = (tasks) => tasks.map((task) => ({ ...task }));
  try {
    const raw = storage.getItem(key);
    if (raw === null) return { ok: true, source: "initial", tasks: clone(fallbackTasks) };
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== STORAGE_VERSION || !isValidTaskList(parsed.tasks)) {
      throw new Error("Некорректная версия или структура сохранённых задач");
    }
    return { ok: true, source: "storage", tasks: clone(parsed.tasks) };
  } catch (error) {
    return { ok: false, source: "fallback", tasks: clone(fallbackTasks),
      error: `Не удалось восстановить данные: ${error.message}` };
  }
}

export function saveTasks(storage, key, tasks) {
  if (!isValidTaskList(tasks)) return { ok: false, error: "Невозможно сохранить некорректные задачи" };
  try {
    storage.setItem(key, JSON.stringify({ version: STORAGE_VERSION, tasks }));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: `Ошибка записи: ${error.message}` };
  }
}

export function removeSavedTasks(storage, key) {
  try {
    storage.removeItem(key);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: `Ошибка сброса: ${error.message}` };
  }
}
