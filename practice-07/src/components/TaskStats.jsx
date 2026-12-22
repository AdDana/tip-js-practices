export default function TaskStats({ stats }) {
  return (
    <section className="stats" aria-label="Статистика">
      <div><span>Всего задач</span><strong>{stats.total}</strong></div>
      <div><span>Выполнено</span><strong>{stats.completed}</strong></div>
      <div><span>В работе</span><strong>{stats.active}</strong></div>
    </section>
  );
}

