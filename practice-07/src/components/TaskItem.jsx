export default function TaskItem({ task, categoryName, onToggle, onEdit, onDelete }) {
  const priorities = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };

  return (
    <li className="task-card" data-task-id={task.id}>
      <div className="task-heading">
        {/* React выводит название как текст: введённые HTML-теги не выполняются. */}
        <h3>{task.title}</h3>
        <span className={task.completed ? 'badge done' : 'badge active'}>
          {task.completed ? 'Выполнена' : 'В работе'}
        </span>
      </div>
      <p className="task-meta">№ {task.id} · {categoryName} · Приоритет: {priorities[task.priority]}</p>
      <div className="actions">
        <button type="button" onClick={() => onToggle(task.id)}>
          {task.completed ? 'Вернуть в работу' : 'Завершить'}
        </button>
        <button type="button" className="secondary" onClick={() => onEdit(task.id)}>Редактировать</button>
        <button type="button" className="danger" onClick={() => onDelete(task.id)}>Удалить</button>
      </div>
    </li>
  );
}

