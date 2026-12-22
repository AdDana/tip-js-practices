export default function TaskFilters({ filters, categories, onChange }) {
  function change(event) {
    // Форма хранит строки. task-api передаёт их серверу в адресе запроса.
    onChange({ ...filters, [event.target.name]: event.target.value });
  }

  function reset() {
    onChange({ q: '', completed: '', priority: '', categoryId: '' });
  }

  return (
    <section className="panel">
      <h2>Поиск и фильтры</h2>
      <div className="filter-grid">
        <div className="field">
          <label htmlFor="q">Поиск по названию</label>
          <input id="q" name="q" maxLength={100} value={filters.q} onChange={change} />
        </div>
        <div className="field">
          <label htmlFor="completed-filter">Статус</label>
          <select id="completed-filter" name="completed" value={filters.completed} onChange={change}>
            <option value="">Все</option>
            <option value="false">В работе</option>
            <option value="true">Выполненные</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="priority-filter">Приоритет</label>
          <select id="priority-filter" name="priority" value={filters.priority} onChange={change}>
            <option value="">Все</option>
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="category-filter">Категория</label>
          <select id="category-filter" name="categoryId" value={filters.categoryId} onChange={change}>
            <option value="">Все</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </div>
      </div>
      <button type="button" className="secondary" onClick={reset}>Сбросить фильтры</button>
    </section>
  );
}
