import { useState } from 'react';
import { tasks as initialTasks, categories } from './data.js';
import { createInitialFilters } from './variant.js';
import TaskForm from './components/TaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskStats from './components/TaskStats.jsx';
import { addTask, updateTask, toggleTask, removeTask, selectTasks, getTaskStats } from './domain/task-service.js';

export default function App() {
  const [tasks, setTasks] = useState(() => initialTasks.map(task => ({ ...task })));
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('Готово к работе. Начальный фильтр варианта 2 — выполненные задачи.');

  // Эти значения зависят от состояния, поэтому вычисляем их, а не храним отдельно.
  const visibleTasks = selectTasks(tasks, filters);
  const stats = getTaskStats(tasks);
  const editingTask = tasks.find(task => task.id === editingId) ?? null;

  function handleSave(value) {
    if (editingId !== null) {
      if (!tasks.some(task => task.id === editingId)) return false;
      setTasks(previous => updateTask(previous, editingId, value));
      setEditingId(null);
      setMessage('Изменения сохранены. Фильтры продолжают действовать.');
    } else {
      setTasks(previous => {
        // Берём максимум полного массива, а не количество видимых карточек.
        const nextId = Math.max(0, ...previous.map(task => task.id)) + 1;
        return addTask(previous, value, nextId);
      });
      setMessage('Задача создана. Если её не видно, проверьте выбранные фильтры.');
    }
    return true;
  }

  function handleEdit(id) {
    setEditingId(id);
    setMessage('Задача открыта в форме. Измените поля и нажмите «Сохранить изменения».');
  }

  function handleCancel() {
    setEditingId(null);
    setMessage('Форма очищена. Задачи не изменены.');
  }

  function handleToggle(id) {
    setTasks(previous => toggleTask(previous, id));
    setMessage('Статус изменён. Список и статистика пересчитаны.');
  }

  function handleDelete(id) {
    const task = tasks.find(item => item.id === id);
    if (!task || !window.confirm(`Удалить задачу «${task.title}»?`)) return;
    // confirm нельзя помещать внутрь setTasks: React может вызвать обновление повторно.
    setTasks(previous => removeTask(previous, id));
    if (editingId === id) setEditingId(null);
    setMessage('Задача удалена.');
  }

  return (
    <main>
      <header className="page-header">
        <p className="eyebrow">Практическая работа 7 · Вариант 2</p>
        <h1>Мои задачи</h1>
        <p>Учёба, проект и организация — всё в одном списке.</p>
        <p className="muted">Данные хранятся в памяти. Обновление страницы восстанавливает исходный набор.</p>
      </header>
      <TaskStats stats={stats} />
      <p className="notice" role="status">{message}</p>
      <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
      <div className="workspace">
        {/* Новый key заново создаёт форму при переходе от одной задачи к другой. */}
        <TaskForm
          key={editingId ?? 'new'}
          categories={categories}
          initialTask={editingTask}
          onSave={handleSave}
          onCancel={handleCancel}
        />
        <TaskList
          tasks={visibleTasks}
          categories={categories}
          onToggle={handleToggle}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </main>
  );
}

