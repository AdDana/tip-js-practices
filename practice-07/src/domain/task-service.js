// В этом файле только работа с данными: здесь нет React, DOM или запросов.
export function validateTaskDraft(draft, categories) {
  const title = typeof draft.title === 'string' ? draft.title.trim() : '';
  const priority = draft.priority;
  const categoryId = Number(draft.categoryId);
  const errors = {};

  if (title.length === 0 || title.length > 100) {
    errors.title = 'Введите название от 1 до 100 символов.';
  }
  if (!['low', 'medium', 'high'].includes(priority)) {
    errors.priority = 'Выберите приоритет из списка.';
  }
  if (!Number.isInteger(categoryId) || !categories.some(category => category.id === categoryId)) {
    errors.categoryId = 'Выберите существующую категорию.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    value: { title, priority, categoryId },
    errors,
  };
}

export function selectTasks(tasks, filters) {
  const query = filters.q.trim().toLowerCase();

  return tasks.filter(task => {
    if (query && !task.title.toLowerCase().includes(query)) return false;
    // Строка 'false' непустая. Поэтому Boolean(filters.completed) здесь не подходит.
    if (filters.completed !== '' && task.completed !== (filters.completed === 'true')) return false;
    if (filters.priority !== '' && task.priority !== filters.priority) return false;
    if (filters.categoryId !== '' && task.categoryId !== Number(filters.categoryId)) return false;
    return true;
  });
}

export function getTaskStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  return { total, completed, active: total - completed };
}

export function addTask(tasks, value, id) {
  if (!Number.isSafeInteger(id) || id <= 0 || tasks.some(task => task.id === id)) {
    throw new Error('Идентификатор должен быть положительным целым числом и не повторяться.');
  }
  const newTask = { id, title: value.title, completed: false, priority: value.priority, categoryId: value.categoryId };
  return [...tasks, newTask];
}

export function updateTask(tasks, id, value) {
  return tasks.map(task => {
    if (task.id !== id) return task;
    // Копируем прежнюю задачу: её id и completed остаются прежними.
    return { ...task, title: value.title, priority: value.priority, categoryId: value.categoryId };
  });
}

export function toggleTask(tasks, id) {
  return tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
}

export function removeTask(tasks, id) {
  return tasks.filter(task => task.id !== id);
}

