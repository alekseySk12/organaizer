import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import TaskForm from '../components/TaskForm.jsx';
import Spinner from '../components/Spinner.jsx';
import { fmtDate } from '../components/TaskList.jsx';

function TaskBlock({ title, tasks, empty, onDone, danger }) {
  return (
    <section className="panel">
      <h2 className={danger && tasks.length ? 'overdue' : ''}>{title}</h2>
      {tasks.length === 0 ? <p className="empty">{empty}</p> : (
        <ul className="list compact">
          {tasks.map((t) => (
            <li key={t.id} className="item">
              <input type="checkbox" onChange={() => onDone(t)} aria-label={`Выполнено: ${t.title}`} />
              <div className="item-main">
                <div className="item-title">{t.title}</div>
                <div className="meta"><span>{fmtDate(t.due_date)}</span></div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api('/dashboard').then(setData).catch((e) => setError(e.message));
  }, [reload]);
  useEffect(() => {
    api('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const done = async (t) => {
    try {
      await api(`/tasks/${t.id}/status`, { method: 'PATCH', body: { status: 'done' } });
      setReload((n) => n + 1);
    } catch (e) { setError(e.message); }
  };

  return (
    <section>
      <div className="page-head">
        <h1>Здравствуйте, {user.name}</h1>
        <button className="btn btn-primary" onClick={() => setAdding(true)}>Новая задача</button>
      </div>
      {error && <p role="alert" className="error">{error}</p>}
      {!data ? <Spinner /> : (
        <div className="dash">
          <TaskBlock title="Просрочено" tasks={data.overdue} danger onDone={done} empty="Просроченных задач нет." />
          <TaskBlock title="Сегодня" tasks={data.today} onDone={done} empty="На сегодня задач нет." />
          <section className="panel">
            <h2>События на неделю</h2>
            {data.upcomingEvents.length === 0 ? <p className="empty">Ближайших событий нет.</p> : (
              <ul className="list compact">
                {data.upcomingEvents.map((e) => (
                  <li key={e.id} className="item">
                    <div className="item-main">
                      <div className="item-title">{e.title}</div>
                      <div className="meta"><span>{fmtDate(e.starts_at)}</span>{e.location && <span>{e.location}</span>}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
      {adding && (
        <TaskForm categories={categories} onClose={() => setAdding(false)}
                  onSaved={() => { setAdding(false); setReload((n) => n + 1); }} />
      )}
    </section>
  );
}
