const demoTasks = [
  { id: 1,  title: "Изучить функции",           completed: true,  priority: "medium" },
  { id: 4,  title: "Подготовить модель задач",  completed: false, priority: "high"   },
  { id: 7,  title: "Проверить методы массивов", completed: false, priority: "low"    },
  { id: 10, title: "Оформить README",           completed: true,  priority: "medium" },
];

// Проверка id: положительное целое число.
function isValidId(id) {
  if (typeof id !== "number") {
    return false;
  }
  if (Number.isSafeInteger(id) === false) {
    return false;
  }
  if (id <= 0) {
    return false;
  }
  return true;
}

// Поиск задачи по id (используется внутри setTaskCompleted).
function findTaskById(tasks, id) {
  return tasks.find(function (task) {
    return task.id === id;
  });
}

// Функция из ПР2: меняет статус одной задачи, возвращает новый массив.
function setTaskCompleted(tasks, id, completed) {
  if (isValidId(id) === false) {
    return { ok: false, error: "id должен быть положительным целым числом" };
  }

  if (typeof completed !== "boolean") {
    return { ok: false, error: "completed должен быть true или false" };
  }

  const task = findTaskById(tasks, id);
  if (task === undefined) {
    return { ok: false, error: "Задача с id " + id + " не найдена" };
  }

  const newTasks = tasks.map(function (item) {
    if (item.id === id) {
      return { ...item, completed: completed };
    }
    return item;
  });

  return { ok: true, tasks: newTasks };
}

// --- Проверка 1: успешное изменение id = 4 ---
const success = setTaskCompleted(demoTasks, 4, true);
console.log("ok:", success.ok);

let newTask4;
for (let i = 0; i < success.tasks.length; i = i + 1) {
  if (success.tasks[i].id === 4) {
    newTask4 = success.tasks[i];
  }
}
console.log("в новой записи completed:", newTask4.completed);

let oldTask4;
for (let i = 0; i < demoTasks.length; i = i + 1) {
  if (demoTasks[i].id === 4) {
    oldTask4 = demoTasks[i];
  }
}
console.log("в исходной записи completed:", oldTask4.completed);
console.log("новый массив !== исходного:", success.tasks !== demoTasks);

// --- Проверка 2: задача с id = 777 не существует ---
const failure = setTaskCompleted(demoTasks, 777, true);
console.log("ok:", failure.ok);
console.log("error:", failure.error);
console.log("исходный массив не изменился:", demoTasks.length === 4);