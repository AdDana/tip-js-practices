import { useEffect, useState } from 'react';
import { api } from './config.js';
import { createInitialFilters } from './variant.js';
import { useTaskData } from './hooks/useTaskData.js';
import TaskForm from './components/TaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';

export default function App() {
  const [filters, setFilters] = useState(createInitialFilters);
  // Фильтр может скрыть карточку, поэтому храним саму редактируемую задачу.
  const [editingTask, setEditingTask] = useState(null);
  const [notice, setNotice] = useState('');
  const data = useTaskData({ api, filters });
  const { tasks, categories, meta } = data.snapshot;
  const isLoading = data.status === 'loading';

  // Диагностический вывод для задания 2 КР3: открыть /?kr3=1.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('kr3') === '1') {
      console.log(isLoading, tasks.length);
    }
  }, [isLoading, tasks.length]);
  const disabled = data.pending || data.status !== 'ready';
  const completedCount = tasks.filter(task => task.completed).length;

  async function save(value) {
    setNotice('');
    const id = editingTask ? editingTask.id : null;
    const saved = await data.saveTask(id, value);
    if (saved) {
      setEditingTask(null);
      setNotice('Задача сохранена. Получаем обновлённый список.');
    }
    return saved;
  }

  async function toggle(task) {
    setNotice('');
    if (await data.toggleTask(task)) {
      setNotice('Статус изменён. Получаем обновлённый список.');
    }
  }

  async function remove(task) {
    if (!window.confirm(`Удалить задачу «${task.title}»?`)) return;
    setNotice('');
    if (await data.deleteTask(task.id)) {
      if (editingTask && editingTask.id === task.id) setEditingTask(null);
      setNotice('Задача удалена. Получаем обновлённый список.');
    }
  }

  async function reset() {
    if (!window.confirm('Восстановить 12 исходных задач? Текущие изменения будут потеряны.')) return;
    setNotice('');
    if (await data.resetData()) {
      setEditingTask(null);
      setNotice('Исходные задачи восстановлены.');
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">Практическая работа 8 · Вариант 2</p>
        <h1>Мои задачи</h1>
        <p className="muted">React-приложение с сервером. Изменения сохраняются до перезапуска API.</p>
      </header>

      <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
      <div className="actions">
        <button type="button" onClick={data.refresh}>Обновить список</button>
        <button type="button" className="secondary" disabled={disabled} onClick={reset}>
          Восстановить набор
        </button>
      </div>

      <p className="notice" role="status">{data.pending ? 'Сохранение…' : notice}</p>
      {data.mutationError && (
        <p className="message error" role="alert">
          Изменение не подтверждено: {data.mutationError.message}
          {' '}При сетевой ошибке обновите список перед повтором.
        </p>
      )}

      {categories.length > 0 && (
        <TaskForm
          key={editingTask ? editingTask.id : 'new'}
          categories={categories}
          initialTask={editingTask}
          onSave={save}
          onCancel={() => setEditingTask(null)}
          disabled={disabled}
        />
      )}

      <section className="panel" aria-busy={data.status === 'loading'}>
        <h2>Список задач</h2>
        {data.status === 'loading' && (
          <p className="message" role="status">Загрузка… Предыдущий список может быть устаревшим.</p>
        )}
        {data.status === 'error' && (
          <p className="message error" role="alert">
            Не удалось обновить список: {data.error.message}
            {' '}Показан последний успешный результат. Нажмите «Обновить список».
          </p>
        )}
        {data.status === 'ready' && tasks.length === 0 && (
          <p className="message">По выбранным условиям задач нет. Измените поиск или сбросьте фильтры.</p>
        )}
        <p className="muted" data-testid="task-stats">
          В последней полученной выборке: {meta.total}.
          {' '}Выполнено: {completedCount}. В работе: {tasks.length - completedCount}.
        </p>
        <TaskList
          tasks={tasks}
          categories={categories}
          disabled={disabled}
          onEdit={setEditingTask}
          onToggle={toggle}
          onDelete={remove}
        />
      </section>
    </main>
  );
}
