import { useEffect, useState } from 'react';
import { api, toQuery } from '../api/client.js';
import TaskFilters from '../components/TaskFilters.jsx';
import TaskList from '../components/TaskList.jsx';
import TaskForm from '../components/TaskForm.jsx';
import Pagination from '../components/Pagination.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Spinner from '../components/Spinner.jsx';

export default function TasksPage() {
  const [filters, setFilters] = useState({
    search: '', status: '', priority: '', category_id: '', sort: 'due', page: 1
  });
  const [result, setResult] = useState({ data: [], meta: { pages: 1 } });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);   // null — форма закрыта, {} — новая задача
  const [deleting, setDeleting] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  // Запрос уходит через 300 мс после последнего изменения фильтров, чтобы не нагружать сервер при вводе
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const r = await api(`/tasks?${toQuery(filters)}`);
        if (!cancelled) { setResult(r); setError(''); }
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [filters, reload]);

  const refresh = () => setReload((n) => n + 1);

  const toggleDone = async (task) => {
    const status = task.status === 'done' ? 'todo' : 'done';
    try {
      await api(`/tasks/${task.id}/status`, { method: 'PATCH', body: { status } });
      refresh();
    } catch (e) { setError(e.message); }
  };

  const confirmDelete = async () => {
    try {
      await api(`/tasks/${deleting.id}`, { method: 'DELETE' });
      setDeleting(null);
      // если удалили последнюю задачу на странице — вернуться на предыдущую
      if (result.data.length === 1 && filters.page > 1) setFilters({ ...filters, page: filters.page - 1 });
      else refresh();
    } catch (e) { setError(e.message); setDeleting(null); }
  };

  return (
    <section>
      <div className="page-head">
        <h1>Задачи</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}>Новая задача</button>
      </div>
      <TaskFilters value={filters} categories={categories} onChange={(f) => setFilters({ ...f, page: 1 })} />
      {error && <p role="alert" className="error">{error}</p>}
      {loading ? <Spinner /> : (
        <TaskList tasks={result.data} onToggle={toggleDone} onEdit={setEditing} onDelete={setDeleting} />
      )}
      <Pagination page={filters.page} pages={result.meta.pages}
                  onPage={(page) => setFilters({ ...filters, page })} />
      {editing && (
        <TaskForm task={editing.id ? editing : null} categories={categories}
                  onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />
      )}
      {deleting && (
        <ConfirmDialog title="Удалить задачу?" text={`«${deleting.title}» будет удалена без возможности восстановления.`}
                       onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
      )}
    </section>
  );
}
