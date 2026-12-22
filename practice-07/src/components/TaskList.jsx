import TaskItem from './TaskItem.jsx';

export default function TaskList({ tasks, categories, onToggle, onEdit, onDelete }) {
  return (
    <section aria-labelledby="task-list-title">
      <div className="section-heading">
        <h2 id="task-list-title">Список задач</h2>
        <span className="muted">Найдено: {tasks.length}</span>
      </div>
      {tasks.length === 0 ? (
        <p className="empty">Список задач пуст</p>
      ) : (
        <ul className="task-list">
          {tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              categoryName={categories.find(category => category.id === task.categoryId)?.name ?? 'Без категории'}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

