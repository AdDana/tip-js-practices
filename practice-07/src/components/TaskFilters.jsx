export default function TaskFilters({ filters, categories, onChange }) {
  function changeField(name, value) {
    onChange({ ...filters, [name]: value });
  }

  function resetFilters() {
    // Сброс убирает все ограничения, а не возвращает фильтр варианта.
    onChange({ q: '', completed: '', priority: '', categoryId: '' });
  }

  return (
    <section aria-labelledby="filters-title">
      <div className="section-heading">
        <h2 id="filters-title">Поиск и фильтры</h2>
        <button type="button" className="secondary" onClick={resetFilters}>Сбросить фильтры</button>
      </div>
      <div className="status-filters" role="group" aria-label="Фильтр по статусу">
        {[
          ['', 'Все'],
          ['false', 'В работе'],
          ['true', 'Завершенные'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={filters.completed === value ? 'is-active' : 'secondary'}
            aria-pressed={filters.completed === value}
            onClick={() => changeField('completed', value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="filters-grid">
        <div>
          <label htmlFor="filter-query">Поиск по названию</label>
          <input id="filter-query" type="search" value={filters.q} onChange={event => changeField('q', event.target.value)} placeholder="Например, проверить" />
        </div>
        <div>
          <label htmlFor="filter-completed">Статус</label>
          <select id="filter-completed" value={filters.completed} onChange={event => changeField('completed', event.target.value)}>
            <option value="">Все статусы</option>
            <option value="false">В работе</option>
            <option value="true">Завершенные</option>
          </select>
        </div>
        <div>
          <label htmlFor="filter-priority">Приоритет</label>
          <select id="filter-priority" value={filters.priority} onChange={event => changeField('priority', event.target.value)}>
            <option value="">Все приоритеты</option>
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
          </select>
        </div>
        <div>
          <label htmlFor="filter-category">Категория</label>
          <select id="filter-category" value={filters.categoryId} onChange={event => changeField('categoryId', event.target.value)}>
            <option value="">Все категории</option>
            {categories.map(category => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
          </select>
        </div>
      </div>
    </section>
  );
}

