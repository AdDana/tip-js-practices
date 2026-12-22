const priorityNames = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };

export default function TaskList({ tasks, categories, disabled, onEdit, onToggle, onDelete }) {
  return (
    <ul className="task-list" aria-label="Задачи">
      {tasks.map(task => {
        const category = categories.find(item => item.id === task.categoryId);
        return (
          <li key={task.id} data-task-id={task.id} className={task.completed ? 'task-card is-completed' : 'task-card'}>
            <h3 className="task-title">{task.title}</h3>
            <p className="muted">
              № {task.id} · {task.completed ? 'Выполнена' : 'В работе'}
              {' '}· {priorityNames[task.priority]}
              {' '}· {category ? category.name : 'Неизвестная категория'}
            </p>
            <div className="actions">
              <button type="button" disabled={disabled} onClick={() => onToggle(task)}>
                {task.completed ? 'Вернуть в работу' : 'Завершить'}
              </button>
              <button type="button" className="secondary" disabled={disabled} onClick={() => onEdit(task)}>
                Редактировать
              </button>
              <button type="button" className="danger" disabled={disabled} onClick={() => onDelete(task)}>
                Удалить
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
