import { getTaskStats } from "./task-service.js";

export function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task-card";
  li.dataset.taskId = String(task.id);

  if (task.completed === true) {
    li.classList.add("is-completed");
  }

  // Название задачи — обычным текстом, без HTML.
  const title = document.createElement("h3");
  title.className = "task-title";
  title.textContent = task.title;
  li.append(title);

  // Статус: строго "Выполнена" или "В работе".
  const status = document.createElement("span");
  status.className = "task-status";
  if (task.completed === true) {
    status.textContent = "Выполнена";
  } else {
    status.textContent = "В работе";
  }
  li.append(status);

  // Приоритет: low/medium/high → Низкий/Средний/Высокий.
  const priority = document.createElement("span");
  priority.className = "task-priority";

  if (task.priority === "low") {
    priority.textContent = "Низкий";
  } else if (task.priority === "high") {
    priority.textContent = "Высокий";
  } else {
    priority.textContent = "Средний";
  }
  li.append(priority);

  // Блок с кнопками.
  const actions = document.createElement("div");
  actions.className = "task-actions";

  // Кнопка переключения статуса.
  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.dataset.action = "toggle";

  if (task.completed === true) {
    toggleButton.setAttribute("aria-pressed", "true");
  } else {
    toggleButton.setAttribute("aria-pressed", "false");
  }

  const toggleLabel = document.createElement("span");
  toggleLabel.className = "action-label";
  toggleLabel.textContent = "Выполнена";
  toggleButton.append(toggleLabel);
  actions.append(toggleButton);

  // Кнопка перевода общей формы в режим редактирования.
  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.dataset.action = "edit";
  const editLabel = document.createElement("span");
  editLabel.className = "action-label";
  editLabel.textContent = "Изменить";
  editButton.append(editLabel);
  actions.append(editButton);

  // Кнопка удаления.
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.dataset.action = "delete";

  const deleteLabel = document.createElement("span");
  deleteLabel.className = "action-label";
  deleteLabel.textContent = "Удалить";
  deleteButton.append(deleteLabel);
  actions.append(deleteButton);

  li.append(actions);

  return li;
}

export function renderTaskList(listElement, tasks) {
  const cards = [];

  for (let i = 0; i < tasks.length; i = i + 1) {
    const card = createTaskElement(tasks[i]);
    cards.push(card);
  }

  listElement.replaceChildren(...cards);
}

export function renderSummary(summaryElement, tasks, visibleCount) {
  const stats = getTaskStats(tasks);

  const totalEl = summaryElement.querySelector('[data-stat="total"]');
  if (totalEl !== null) {
    totalEl.textContent = String(stats.total);
  }

  const completedEl = summaryElement.querySelector('[data-stat="completed"]');
  if (completedEl !== null) {
    completedEl.textContent = String(stats.completed);
  }

  const pendingEl = summaryElement.querySelector('[data-stat="pending"]');
  if (pendingEl !== null) {
    pendingEl.textContent = String(stats.pending);
  }

  const progressEl = summaryElement.querySelector('[data-stat="progress"]');
  if (progressEl !== null) {
    progressEl.textContent = stats.progress.toFixed(1) + "%";
  }

  const visibleEl = summaryElement.querySelector('[data-stat="visible"]');
  if (visibleEl !== null) {
    visibleEl.textContent = String(visibleCount);
  }
}

export function renderEmptyState(messageElement, total, visibleCount) {
  if (total === 0 && visibleCount === 0) {
    messageElement.textContent = "Список задач пуст.";
    messageElement.hidden = false;
    return;
  }

  if (total > 0 && visibleCount === 0) {
    messageElement.textContent = "Нет задач по выбранному фильтру.";
    messageElement.hidden = false;
    return;
  }

  messageElement.textContent = "";
  messageElement.hidden = true;
}
