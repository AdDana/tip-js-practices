// filter создаёт новый массив. В исходных задачах ничего не меняется.
export function selectTasks(tasks, filters) {
  const query = filters.q.toLocaleLowerCase('ru-RU');

  return tasks.filter(task => {
    // Каждое условие обязательно: фильтры работают вместе, через И.
    if (filters.completed !== null && task.completed !== filters.completed) {
      return false;
    }
    if (filters.priority !== null && task.priority !== filters.priority) {
      return false;
    }
    if (filters.categoryId !== null && task.categoryId !== filters.categoryId) {
      return false;
    }

    const title = task.title.toLocaleLowerCase('ru-RU');
    return title.includes(query);
  });
}

// Идентификаторы идут с пропусками, поэтому tasks[id] здесь не подходит.
export function findTask(tasks, id) {
  const task = tasks.find(task => task.id === id);
  if (task === undefined) {
    return null;
  }
  return task;
}

