import { categories as seedCategories, tasks as seedTasks } from './data.js';
import { selectTasks, findTask } from './task-service.js';
const noFilters = { completed: null, priority: null, categoryId: null, q: '' };

export function createStore() {
  let tasks;
  let nextId;
  const categories = seedCategories.map(item => ({ ...item }));
  function reset() {
    tasks = seedTasks.map(item => ({ ...item }));
    nextId = Math.max(0, ...tasks.map(item => item.id)) + 1;
    return { reset: true, total: tasks.length };
  }
  reset();
  return {
    listTasks: (filters = noFilters) => selectTasks(tasks, filters).map(item => ({ ...item })),
    getTask: id => { const task = findTask(tasks, id); return task ? { ...task } : null; },
    listCategories: () => categories.map(item => ({ ...item })),
    reset,
    createTask(value) {
      // id назначает сервер. Длина массива не подходит: записи можно удалять.
      const task = {
        id: nextId,
        title: value.title,
        completed: false,
        priority: value.priority,
        categoryId: value.categoryId,
      };
      tasks.push(task);
      nextId += 1;
      return { ...task };
    },
    updateTask(id, changes) {
      const index = tasks.findIndex(task => task.id === id);
      if (index < 0) return null;
      // changes уже проверен. Непереданные поля, в том числе completed,
      // сохраняются; исходный id нельзя заменить даже при прямом вызове.
      tasks[index] = { ...tasks[index], ...changes, id: tasks[index].id };
      return { ...tasks[index] };
    },
    deleteTask(id) {
      const index = tasks.findIndex(task => task.id === id);
      if (index < 0) return false;
      tasks.splice(index, 1);
      // nextId не уменьшается: удаленный идентификатор не используем снова.
      return true;
    },
  };
}
