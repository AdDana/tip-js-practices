import { ApiError } from "./api-client.js";
import { validateTaskDraft } from "./form-validation.js";

export function messageForError(error) {
  if (!(error instanceof ApiError)) return "Не удалось выполнить операцию.";
  if (error.kind === "timeout") return "Сервер не ответил вовремя. Попробуйте ещё раз.";
  if (error.kind === "network") return "Нет соединения с учебным API. Проверьте, запущен ли npm start.";
  if (error.kind === "invalid-response") return "Сервер вернул ответ неожиданного формата.";
  if (error.kind === "http" && error.status === 404) return "Запись уже отсутствует на сервере. Обновите список.";
  if (error.kind === "http") return error.message || `Сервер вернул ошибку ${error.status}.`;
  return "Не удалось выполнить операцию.";
}

// view — адаптер из dom-app.js. Контроллер не должен обращаться к document.
// Обязательные методы результата:
// start, applyFilters, refresh, submit, beginEdit, cancelEdit,
// toggleTask, deleteTask, resetData и destroy.
export function createAppController({ api, view, validateDraft = validateTaskDraft } = {}) {
  const apiMethods = ["loadInitialData", "getTasks", "createTask", "updateTask",
    "setTaskCompleted", "deleteTask", "resetDemoData"];
  const viewMethods = ["setListState", "setTasks", "setCategories", "setTotal",
    "setFormTask", "showFormErrors", "setMutationPending", "notify"];
  if (!api || !view || typeof validateDraft !== "function" ||
      apiMethods.some((name) => typeof api[name] !== "function") ||
      viewMethods.some((name) => typeof view[name] !== "function")) {
    throw new TypeError("Неверные зависимости контроллера");
  }

  let tasks = [];
  let categories = null;
  let filters = {};
  let editingId = null;
  let activeRequest = null;
  let requestSequence = 0;
  let destroyed = false;

  async function loadCurrentTasks() {
    if (destroyed) return;
    activeRequest?.abort();
    const request = new AbortController();
    const sequence = ++requestSequence;
    activeRequest = request;
    view.setListState("loading");
    try {
      let result;
      if (categories === null) {
        result = await api.loadInitialData(filters, { signal: request.signal });
      } else {
        result = await api.getTasks(filters, { signal: request.signal });
      }
      if (destroyed || request.signal.aborted || sequence !== requestSequence) return;
      if (categories === null) {
        categories = result.categories;
        view.setCategories(categories);
      }
      tasks = result.tasks;
      view.setTasks(tasks, categories);
      view.setTotal(result.meta.total);
      view.setListState(tasks.length ? "ready" : "empty");
    } catch (error) {
      if (destroyed || request.signal.aborted || sequence !== requestSequence ||
          (error instanceof ApiError && error.kind === "aborted")) return;
      view.setListState("error", messageForError(error));
    } finally {
      if (activeRequest === request) activeRequest = null;
    }
  }

  async function mutate(operation, successMessage, onSuccess = () => {}) {
    if (destroyed) return;
    view.setMutationPending(true);
    try {
      await operation();
      onSuccess();
      view.notify(successMessage, "success");
      await loadCurrentTasks();
    } catch (error) {
      if (!(error instanceof ApiError && error.kind === "aborted")) {
        view.notify(messageForError(error), "error");
      }
    } finally {
      view.setMutationPending(false);
    }
  }

  function cancelEdit() {
    editingId = null;
    view.setFormTask(null);
    view.showFormErrors({});
  }

  function beginEdit(id) {
    const task = tasks.find((item) => item.id === id);
    if (!task) {
      view.notify("Задача отсутствует в текущем списке.", "error");
      return false;
    }
    editingId = id;
    view.showFormErrors({});
    view.setFormTask(task);
    return true;
  }

  async function submit(draft) {
    const validation = validateDraft(draft, categories ?? []);
    view.showFormErrors(validation.errors);
    if (!validation.valid) return false;
    return mutate(
      () => editingId === null
        ? api.createTask(validation.value)
        : api.updateTask(editingId, validation.value),
      editingId === null ? "Задача создана." : "Задача обновлена.",
      cancelEdit,
    );
  }

  function toggleTask(id) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return Promise.resolve(false);
    return mutate(
      () => api.setTaskCompleted(id, !task.completed),
      "Статус задачи изменён.",
    );
  }

  function deleteTask(id) {
    if (!tasks.some((item) => item.id === id)) return Promise.resolve(false);
    return mutate(() => api.deleteTask(id), "Задача удалена.", () => {
      if (editingId === id) cancelEdit();
    });
  }

  return {
    start(initialFilters = {}) {
      filters = { ...initialFilters };
      return loadCurrentTasks();
    },
    applyFilters(nextFilters = {}) {
      filters = { ...nextFilters };
      return loadCurrentTasks();
    },
    refresh: loadCurrentTasks,
    submit,
    beginEdit,
    cancelEdit,
    toggleTask,
    deleteTask,
    resetData() {
      return mutate(() => api.resetDemoData(), "Данные восстановлены на сервере.", cancelEdit);
    },
    destroy() {
      destroyed = true;
      requestSequence += 1;
      activeRequest?.abort();
      activeRequest = null;
    },
  };
}
