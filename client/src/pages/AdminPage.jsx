import { useEffect, useState } from 'react';
import { api, toQuery } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Pagination from '../components/Pagination.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

export default function AdminPage() {
  const { user: me } = useAuth();
  const [stats, setStats] = useState(null);
  const [q, setQ] = useState({ search: '', page: 1 });
  const [result, setResult] = useState({ data: [], meta: { pages: 1 } });
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api('/admin/stats').then(setStats).catch((e) => setError(e.message));
  }, [reload]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      api(`/admin/users?${toQuery({ ...q, limit: 10 })}`)
        .then((r) => { if (!cancelled) { setResult(r); setError(''); } })
        .catch((e) => { if (!cancelled) setError(e.message); });
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [q, reload]);

  const toggleBlock = async (u) => {
    try {
      await api(`/admin/users/${u.id}/block`, { method: 'PATCH' });
      setReload((n) => n + 1);
    } catch (e) { setError(e.message); }
  };

  const confirmDelete = async () => {
    try {
      await api(`/admin/users/${deleting.id}`, { method: 'DELETE' });
      setDeleting(null);
      if (result.data.length === 1 && q.page > 1) setQ({ ...q, page: q.page - 1 });
      else setReload((n) => n + 1);
    } catch (e) { setError(e.message); setDeleting(null); }
  };

  const cards = stats && [
    ['Пользователи', stats.users], ['Заблокировано', stats.blocked_users],
    ['Задачи', stats.tasks], ['События', stats.events], ['Заметки', stats.notes]
  ];

  return (
    <section>
      <div className="page-head"><h1>Админ-панель</h1></div>
      {error && <p role="alert" className="error">{error}</p>}
      {cards && (
        <div className="stats">
          {cards.map(([label, value]) => (
            <div key={label} className="stat"><div className="stat-num">{value}</div><div>{label}</div></div>
          ))}
        </div>
      )}
      <div className="filters">
        <input type="search" placeholder="Поиск по имени или email" value={q.search} aria-label="Поиск"
               onChange={(e) => setQ({ search: e.target.value, page: 1 })} />
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Имя</th><th>Email</th><th>Роль</th><th>Статус</th><th /></tr></thead>
          <tbody>
            {result.data.map((u) => {
              const self = u.id === me.id;
              return (
                <tr key={u.id}>
                  <td>{u.id}</td><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td>
                  <td>{u.is_blocked ? <span className="overdue">Заблокирован</span> : 'Активен'}</td>
                  <td className="actions">
                    <button className="btn btn-ghost" disabled={self} onClick={() => toggleBlock(u)}>
                      {u.is_blocked ? 'Разблокировать' : 'Заблокировать'}
                    </button>
                    <button className="btn btn-ghost danger" disabled={self} onClick={() => setDeleting(u)}>Удалить</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pagination page={q.page} pages={result.meta.pages} onPage={(page) => setQ({ ...q, page })} />
      {deleting && (
        <ConfirmDialog title="Удалить пользователя?"
                       text={`${deleting.email} и все его задачи, события и заметки будут удалены безвозвратно.`}
                       onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
      )}
    </section>
  );
}
