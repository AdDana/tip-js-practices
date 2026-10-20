import {
  demoTasks,
  variantNumber,
  variantTasks,
} from "./data.js";

import {
  createTask,
  findTaskById,
  getPendingTasks,
  getTaskTitles,
  getTaskStats,
  addTask,
  setTaskCompleted,
  renameTask,
  removeTask,
} from "./task-service.js";

import { getPrioritySummary } from "./task-extra.js";

// Вспомогательная функция: печатает сводку.
// Здесь используется деструктуризация (требование задания).
function printSummary(tasks, label) {
  const { total, completed, pending, progress } = getTaskStats(tasks);

  console.log("");
  console.log("=== " + label + " ===");
  console.log("Всего: " + total + "; выполнено: " + completed + "; осталось: " + pending);

  if (total === 0) {
    console.log("Задач пока нет");
  } else {
    console.log("Прогресс: " + progress.toFixed(1) + "%");
  }
}

// --------------------------------------------------------------
// ОБЩИЙ СЦЕНАРИЙ
// --------------------------------------------------------------
console.log("========== ОБЩИЙ СЦЕНАРИЙ ==========");

let currentTasks = demoTasks;

console.log("Исходные задачи:");
console.table(currentTasks);

console.log("Названия задач:");
console.log(getTaskTitles(currentTasks));

console.log("Невыполненные задачи:");
console.table(getPendingTasks(currentTasks));

printSummary(currentTasks, "Исходная сводка");

// Шаг 1: добавить задачу id = 20
let result = addTask(currentTasks, 20, "Добавить проверку", "high");
if (result.ok === true) {
  currentTasks = result.tasks;
  console.log("");
  console.log("Добавлена задача id = 20");
} else {
  console.log("Ошибка: " + result.error);
}
printSummary(currentTasks, "После добавления id = 20");

// Шаг 2: установить completed = true для id = 4
result = setTaskCompleted(currentTasks, 4, true);
if (result.ok === true) {
  currentTasks = result.tasks;
  console.log("");
  console.log("Задача id = 4 выполнена");
} else {
  console.log("Ошибка: " + result.error);
}
printSummary(currentTasks, "После выполнения id = 4");

// Шаг 3: переименовать id = 10
result = renameTask(currentTasks, 10, "Подготовить инструкцию запуска");
if (result.ok === true) {
  currentTasks = result.tasks;
  console.log("");
  console.log("Задача id = 10 переименована");
} else {
  console.log("Ошибка: " + result.error);
}
printSummary(currentTasks, "После переименования id = 10");

// Шаг 4: удалить id = 7
result = removeTask(currentTasks, 7);
if (result.ok === true) {
  currentTasks = result.tasks;
  console.log("");
  console.log("Задача id = 7 удалена");
} else {
  console.log("Ошибка: " + result.error);
}
printSummary(currentTasks, "После удаления id = 7");

// Шаг 5: показать ошибку — повторное добавление id = 20
result = addTask(currentTasks, 20, "Повтор", "low");
if (result.ok === true) {
  currentTasks = result.tasks;
  console.log("");
  console.log("Неожиданно: повторное добавление прошло");
} else {
  console.log("");
  console.log("Ожидаемая ошибка: " + result.error);
  console.log("Состояние не изменено");
}
printSummary(currentTasks, "После неудачного добавления");

// Итоговые идентификаторы
const finalIds = currentTasks.map(function (task) {
  return task.id;
});
console.log("");
console.log("Итоговые идентификаторы: " + finalIds);

const demoIds = demoTasks.map(function (task) {
  return task.id;
});
console.log("Исходный demoTasks не изменился: " + demoIds);

// --------------------------------------------------------------
// ИНДИВИДУАЛЬНЫЙ СЦЕНАРИЙ (вариант 2)
// --------------------------------------------------------------
console.log("");
console.log("========== ВАРИАНТ 2: Подготовка выступления ==========");

let variantCurrent = variantTasks;

console.log("Исходные задачи варианта:");
console.table(variantCurrent);
printSummary(variantCurrent, "Исходная сводка варианта");

// Добавить id = 80
result = addTask(variantCurrent, 80, "Подготовить раздаточный материал", "medium");
if (result.ok === true) {
  variantCurrent = result.tasks;
  console.log("");
  console.log("Добавлена задача id = 80");
} else {
  console.log("Ошибка: " + result.error);
}
printSummary(variantCurrent, "После добавления id = 80");

// Установить completed = true для id = 11
result = setTaskCompleted(variantCurrent, 11, true);
if (result.ok === true) {
  variantCurrent = result.tasks;
  console.log("");
  console.log("Задача id = 11 выполнена");
} else {
  console.log("Ошибка: " + result.error);
}
printSummary(variantCurrent, "После выполнения id = 11");

// Переименовать id = 23
result = renameTask(variantCurrent, 23, "Написать и отредактировать текст выступления");
if (result.ok === true) {
  variantCurrent = result.tasks;
  console.log("");
  console.log("Задача id = 23 переименована");
} else {
  console.log("Ошибка: " + result.error);
}
printSummary(variantCurrent, "После переименования id = 23");

// Удалить id = 37
result = removeTask(variantCurrent, 37);
if (result.ok === true) {
  variantCurrent = result.tasks;
  console.log("");
  console.log("Задача id = 37 удалена");
} else {
  console.log("Ошибка: " + result.error);
}
printSummary(variantCurrent, "После удаления id = 37");

// Повторное добавление id = 80 — ожидаемый отказ
result = addTask(variantCurrent, 80, "Дубликат", "low");
if (result.ok === true) {
  variantCurrent = result.tasks;
  console.log("");
  console.log("Неожиданно: повторное добавление прошло");
} else {
  console.log("");
  console.log("Ожидаемая ошибка: " + result.error);
  console.log("Состояние варианта не изменено");
}
printSummary(variantCurrent, "После неудачного добавления");

const variantFinalIds = variantCurrent.map(function (task) {
  return task.id;
});
console.log("");
console.log("Итоговые идентификаторы варианта: " + variantFinalIds);

const variantInitialIds = variantTasks.map(function (task) {
  return task.id;
});
console.log("Исходный variantTasks не изменился: " + variantInitialIds);


// ДОПОЛНИТЕЛЬНОЕ ЗАДАНИЕ
console.log("");
console.log("========== ДОПОЛНИТЕЛЬНОЕ ЗАДАНИЕ: сводка по приоритетам ==========");
console.log(getPrioritySummary(variantCurrent));