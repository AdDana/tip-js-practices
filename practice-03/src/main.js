import { demoTasks, variantTasks, variantNumber } from "./data.js";
import {
  findTaskById,
  setTaskCompleted,
  removeTask,
} from "./task-service.js";
import { getVisibleTasks } from "./task-selectors.js";
import {
  renderTaskList,
  renderSummary,
  renderEmptyState,
} from "./task-view.js";

// Находим все нужные элементы страницы.
const elements = {
  list: document.querySelector("#task-list"),
  filters: document.querySelector("#task-filters"),
  summary: document.querySelector("#task-summary"),
  empty: document.querySelector("#empty-message"),
  message: document.querySelector("#operation-message"),
  datasetLabel: document.querySelector("#dataset-label"),
};

// Если в адресе есть ?dataset=variant, берём данные своего варианта.
const params = new URLSearchParams(window.location.search);
const datasetParam = params.get("dataset");

let initialTasks;
if (datasetParam === "variant") {
  initialTasks = variantTasks;
} else {
  initialTasks = demoTasks;
}

// Копируем исходные задачи, чтобы не менять экспортированный массив.
let currentTasks = [];
for (let i = 0; i < initialTasks.length; i = i + 1) {
  const copy = { ...initialTasks[i] };
  currentTasks.push(copy);
}

let currentFilter = "all";

// Подпись в шапке.
if (datasetParam === "variant") {
  elements.datasetLabel.textContent = "Индивидуальный вариант: " + variantNumber;
} else {
  elements.datasetLabel.textContent = "Общий контрольный набор";
}

// --------------------------------------------------------------
// Отрисовка всего интерфейса
// --------------------------------------------------------------
function renderApp() {
  const visibleTasks = getVisibleTasks(currentTasks, currentFilter);

  renderTaskList(elements.list, visibleTasks);
  renderSummary(elements.summary, currentTasks, visibleTasks.length);
  renderEmptyState(elements.empty, currentTasks.length, visibleTasks.length);

  // Отмечаем активный фильтр.
  const filterButtons = elements.filters.querySelectorAll("[data-filter]");

  for (let i = 0; i < filterButtons.length; i = i + 1) {
    const button = filterButtons[i];
    const filterValue = button.dataset.filter;

    if (filterValue === currentFilter) {
      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");
    } else {
      button.classList.remove("is-active");
      button.setAttribute("aria-pressed", "false");
    }
  }
}

// --------------------------------------------------------------
// Обработчик кликов по кнопкам в списке задач
// --------------------------------------------------------------
function handleTaskListClick(event) {
  if (event.target instanceof Element === false) {
    return;
  }

  // Ищем ближайшую кнопку с data-action (работает и по вложенному span).
  const button = event.target.closest("button[data-action]");
  if (button === null) {
    return;
  }
  if (elements.list.contains(button) === false) {
    return;
  }

  const action = button.dataset.action;
  if (action !== "toggle" && action !== "delete") {
    return;
  }

  // Ищем карточку li.
  const card = button.closest("li[data-task-id]");
  if (card === null) {
    return;
  }

  // dataset хранит строку — превращаем в число.
  const rawId = card.dataset.taskId;
  const id = Number(rawId);

  if (Number.isSafeInteger(id) === false || id <= 0) {
    elements.message.textContent = "Ошибка: неверный id " + rawId;
    return;
  }

  let result;

  if (action === "toggle") {
    // Текущий статус берём из массива, а не из кнопки.
    const task = findTaskById(currentTasks, id);
    if (task === undefined) {
      elements.message.textContent = "Ошибка: задача с id " + id + " не найдена";
      return;
    }

    const newCompleted = !task.completed;
    result = setTaskCompleted(currentTasks, id, newCompleted);
  } else {
    result = removeTask(currentTasks, id);
  }

  // Если сервис вернул ошибку — ничего не меняем.
  if (result.ok === false) {
    elements.message.textContent = "Ошибка: " + result.error;
    return;
  }

  // Успех: сохраняем новый массив и перерисовываем.
  currentTasks = result.tasks;
  elements.message.textContent = "";
  renderApp();
  restoreTaskFocus(id, action);
}

// --------------------------------------------------------------
// Обработчик кликов по кнопкам фильтров
// --------------------------------------------------------------
function handleFilterClick(event) {
  if (event.target instanceof Element === false) {
    return;
  }

  const button = event.target.closest("[data-filter]");
  if (button === null) {
    return;
  }
  if (elements.filters.contains(button) === false) {
    return;
  }

  const filter = button.dataset.filter;
  if (filter !== "all" && filter !== "pending" && filter !== "completed") {
    return;
  }

  currentFilter = filter;
  elements.message.textContent = "";
  renderApp();
}

// --------------------------------------------------------------
// Возврат фокуса после перерисовки (готовая вспомогательная функция)
// --------------------------------------------------------------
function restoreTaskFocus(id, action) {
  const actionButton = elements.list.querySelector(
    '[data-task-id="' + id + '"] button[data-action="' + action + '"]'
  );

  const filterButton = elements.filters.querySelector(
    '[data-filter="' + currentFilter + '"]'
  );

  if (actionButton !== null) {
    actionButton.focus();
  } else if (filterButton !== null) {
    filterButton.focus();
  }
}


elements.list.addEventListener("click", handleTaskListClick);
elements.filters.addEventListener("click", handleFilterClick);

// Первая отрисовка.
try {
  renderApp();
} catch (error) {
  elements.message.textContent = "Ошибка запуска: " + error.message;
  console.error(error);
}