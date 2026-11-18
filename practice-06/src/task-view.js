const PRIORITY_LABELS = Object.freeze({
  low: "Низкий",
  medium: "Средний",
  high: "Высокий",
});

export function createTaskElement(task, category) {
  const item = document.createElement("li");
  item.className = "task-card";
  item.dataset.taskId = String(task.id);
  item.classList.toggle("is-completed", task.completed);

  const title = document.createElement("h3");
  title.className = "task-title";
  title.textContent = task.title;
  item.append(title);

  const meta = document.createElement("div");
  meta.className = "task-meta";
  for (const [className, label] of [
    ["task-status", task.completed ? "Выполнена" : "В работе"],
    ["task-priority", PRIORITY_LABELS[task.priority] ?? task.priority],
    ["task-category", category?.name ?? "Без категории"],
  ]) {
    const node = document.createElement("span");
    node.className = className;
    node.textContent = label;
    meta.append(node);
  }
  item.append(meta);

  const actions = document.createElement("div");
  actions.className = "task-actions";
  for (const [action, caption] of [
    ["toggle", task.completed ? "Вернуть в работу" : "Выполнена"],
    ["edit", "Изменить"],
    ["delete", "Удалить"],
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.action = action;
    const label = document.createElement("span");
    label.className = "action-label";
    label.textContent = caption;
    button.append(label);
    actions.append(button);
  }
  item.append(actions);
  return item;
}

export function renderTaskList(list, tasks, categories) {
  const byId = new Map(categories.map((category) => [category.id, category]));
  list.replaceChildren(...tasks.map((task) => createTaskElement(task, byId.get(task.categoryId))));
}
