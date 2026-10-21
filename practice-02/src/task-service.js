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

// Проверка и нормализация названия.
function checkTitle(title) {
  if (typeof title !== "string") {
    return { ok: false, error: "Название должно быть строкой" };
  }

  const trimmed = title.trim();

  if (trimmed.length === 0) {
    return { ok: false, error: "Название не должно быть пустым" };
  }

  if (trimmed.length > 100) {
    return { ok: false, error: "Название не должно превышать 100 символов" };
  }

  return { ok: true, title: trimmed };
}

// Проверка приоритета.
function checkPriority(priority) {
  if (priority === "low") {
    return true;
  }
  if (priority === "medium") {
    return true;
  }
  if (priority === "high") {
    return true;
  }
  return false;
}

export function createTask(id, title, priority = "medium") {
  if (isValidId(id) === false) {
    return { ok: false, error: "id должен быть положительным целым числом" };
  }

  const titleResult = checkTitle(title);
  if (titleResult.ok === false) {
    return titleResult;
  }

  if (checkPriority(priority) === false) {
    return { ok: false, error: "Приоритет должен быть low, medium или high" };
  }

  const task = {
    id: id,
    title: titleResult.title,
    completed: false,
    priority: priority,
  };

  return { ok: true, task: task };
}

export function findTaskById(tasks, id) {
  return tasks.find(function (task) {
    return task.id === id;
  });
}

export function getPendingTasks(tasks) {
  return tasks.filter(function (task) {
    return task.completed === false;
  });
}

export function getTaskTitles(tasks) {
  return tasks.map(function (task) {
    return task.title;
  });
}

export function getTaskStats(tasks) {
  const total = tasks.length;
  let completed = 0;

  for (let i = 0; i < tasks.length; i = i + 1) {
    if (tasks[i].completed === true) {
      completed = completed + 1;
    }
  }

  const pending = total - completed;

  let progress = 0;
  if (total > 0) {
    progress = (completed / total) * 100;
  }

  return {
    total: total,
    completed: completed,
    pending: pending,
    progress: progress,
  };
}

export function addTask(tasks, id, title, priority = "medium") {
  if (isValidId(id) === false) {
    return { ok: false, error: "id должен быть положительным целым числом" };
  }

  const existing = tasks.find(function (task) {
    return task.id === id;
  });

  if (existing !== undefined) {
    return { ok: false, error: "Задача с id " + id + " уже существует" };
  }

  const createResult = createTask(id, title, priority);
  if (createResult.ok === false) {
    return createResult;
  }

  const newTasks = [...tasks, createResult.task];
  return { ok: true, tasks: newTasks };
}

export function setTaskCompleted(tasks, id, completed) {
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
      const updated = { ...item, completed: completed };
      return updated;
    }
    return item;
  });

  return { ok: true, tasks: newTasks };
}

export function renameTask(tasks, id, title) {
  if (isValidId(id) === false) {
    return { ok: false, error: "id должен быть положительным целым числом" };
  }

  const titleResult = checkTitle(title);
  if (titleResult.ok === false) {
    return titleResult;
  }

  const task = findTaskById(tasks, id);
  if (task === undefined) {
    return { ok: false, error: "Задача с id " + id + " не найдена" };
  }

  const newTasks = tasks.map(function (item) {
    if (item.id === id) {
      const updated = { ...item, title: titleResult.title };
      return updated;
    }
    return item;
  });

  return { ok: true, tasks: newTasks };
}

export function removeTask(tasks, id) {
  if (isValidId(id) === false) {
    return { ok: false, error: "id должен быть положительным целым числом" };
  }

  const task = findTaskById(tasks, id);
  if (task === undefined) {
    return { ok: false, error: "Задача с id " + id + " не найдена" };
  }

  const newTasks = tasks.filter(function (item) {
    return item.id !== id;
  });

  return { ok: true, tasks: newTasks };
}



export function getPrioritySummary(tasks) {
  const summary = {
    low: { total: 0, pending: 0 },
    medium: { total: 0, pending: 0 },
    high: { total: 0, pending: 0 },
  };

  for (let i = 0; i < tasks.length; i = i + 1) {
    const task = tasks[i];

    if (task.priority === "low") {
      summary.low.total = summary.low.total + 1;
      if (task.completed === false) {
        summary.low.pending = summary.low.pending + 1;
      }
    } else if (task.priority === "medium") {
      summary.medium.total = summary.medium.total + 1;
      if (task.completed === false) {
        summary.medium.pending = summary.medium.pending + 1;
      }
    } else if (task.priority === "high") {
      summary.high.total = summary.high.total + 1;
      if (task.completed === false) {
        summary.high.pending = summary.high.pending + 1;
      }
    }
  }

  return summary;
}

// Проверка 1: успешное изменение id = 4.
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

// Проверка 2: задача с id = 777 не существует.
const failure = setTaskCompleted(demoTasks, 777, true);
console.log("ok:", failure.ok);
console.log("error:", failure.error);
console.log("исходный массив не изменился:", demoTasks.length === 4);