export default function TaskFilters({ value, categories, onChange }) {
  const set = (patch) => onChange({ ...value, ...patch });
  return (
    <div className="filters">
      <input type="search" placeholder="Поиск по задачам" value={value.search}
             onChange={(e) => set({ search: e.target.value })} aria-label="Поиск" />
      <select value={value.status} onChange={(e) => set({ status: e.target.value })} aria-label="Статус">
        <option value="">Любой статус</option>
        <option value="todo">К выполнению</option>
        <option value="in_progress">В работе</option>
        <option value="done">Выполнено</option>
      </select>
      <select value={value.priority} onChange={(e) => set({ priority: e.target.value })} aria-label="Приоритет">
        <option value="">Любой приоритет</option>
        <option value="3">Высокий</option>
        <option value="2">Средний</option>
        <option value="1">Низкий</option>
      </select>
      <select value={value.category_id} onChange={(e) => set({ category_id: e.target.value })} aria-label="Категория">
        <option value="">Все категории</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <select value={value.sort} onChange={(e) => set({ sort: e.target.value })} aria-label="Сортировка">
        <option value="due">По сроку</option>
        <option value="priority">По приоритету</option>
        <option value="created">Сначала новые</option>
      </select>
    </div>
  );
}
