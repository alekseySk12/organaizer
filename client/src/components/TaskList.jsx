export const PRIORITY = { 1: 'Низкий', 2: 'Средний', 3: 'Высокий' };
export const STATUS = { todo: 'К выполнению', in_progress: 'В работе', done: 'Выполнено' };

export const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

export default function TaskList({ tasks, onToggle, onEdit, onDelete }) {
  if (!tasks.length) {
    return <p className="empty">Задач нет. Нажмите «Новая задача», чтобы добавить первую.</p>;
  }
  const now = Date.now();
  return (
    <ul className="list">
      {tasks.map((t) => {
        const overdue = t.status !== 'done' && t.due_date && new Date(t.due_date).getTime() < now;
        return (
          <li key={t.id} className={`item ${t.status === 'done' ? 'done' : ''}`}>
            <input type="checkbox" checked={t.status === 'done'} onChange={() => onToggle(t)}
                   aria-label={`Отметить выполненной: ${t.title}`} />
            <div className="item-main">
              <div className="item-title">{t.title}</div>
              <div className="meta">
                <span className={`prio prio-${t.priority}`}>{PRIORITY[t.priority]}</span>
                <span>{STATUS[t.status]}</span>
                {t.due_date && <span className={overdue ? 'overdue' : ''}>до {fmtDate(t.due_date)}</span>}
                {t.category_name && (
                  <span className="chip" style={{ borderColor: t.category_color, color: t.category_color }}>
                    {t.category_name}
                  </span>
                )}
                {t.tags.map((g) => <span key={g} className="tag">#{g}</span>)}
              </div>
            </div>
            <div className="item-actions">
              <button className="btn btn-ghost" onClick={() => onEdit(t)}>Изменить</button>
              <button className="btn btn-ghost danger" onClick={() => onDelete(t)}>Удалить</button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
