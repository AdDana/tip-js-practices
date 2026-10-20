// Общий контрольный набор (не меняется).
export const demoTasks = [
  { id: 1, title: "Изучить функции", completed: true, priority: "medium" },
  { id: 4, title: "Подготовить модель задач", completed: false, priority: "high" },
  { id: 7, title: "Проверить методы массивов", completed: false, priority: "low" },
  { id: 10, title: "Оформить README", completed: true, priority: "medium" },
];

// Вариант 2: «Подготовка выступления».
// K = 1 — выполнена только первая задача (id = 11).
export const variantNumber = 2;

export const variantTasks = [
  { id: 11, title: "Подготовить план выступления", completed: true, priority: "high" },
  { id: 23, title: "Написать текст выступления", completed: false, priority: "medium" },
  { id: 37, title: "Создать слайды", completed: false, priority: "low" },
  { id: 41, title: "Отрепетировать выступление", completed: false, priority: "medium" },
  { id: 58, title: "Проверить оборудование", completed: false, priority: "high" },
  { id: 64, title: "Подготовить ответы на вопросы", completed: false, priority: "low" },
];