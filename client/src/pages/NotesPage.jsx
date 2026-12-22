import { useEffect, useState } from 'react';
import { api, fieldErrors, toQuery } from '../api/client.js';
import Modal from '../components/Modal.jsx';
import Field from '../components/Field.jsx';
import Pagination from '../components/Pagination.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

function NoteForm({ note, onSaved, onClose }) {
  const [form, setForm] = useState({ title: note?.title || '', content: note?.content || '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setFormError('');
    try {
      await api(note ? `/notes/${note.id}` : '/notes', { method: note ? 'PUT' : 'POST', body: form });
      onSaved();
    } catch (err) {
      setErrors(fieldErrors(err));
      setFormError(err.message);
    }
  };

  return (
    <Modal title={note ? 'Редактирование заметки' : 'Новая заметка'} onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <Field label="Заголовок" error={errors.title}><input value={form.title} onChange={set('title')} autoFocus /></Field>
        <Field label="Текст" error={errors.content}><textarea rows={8} value={form.content} onChange={set('content')} /></Field>
        {formError && !Object.keys(errors).length && <p className="error" role="alert">{formError}</p>}
        <div className="row end">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Отмена</button>
          <button className="btn btn-primary">Сохранить</button>
        </div>
      </form>
    </Modal>
  );
}

export default function NotesPage() {
  const [q, setQ] = useState({ search: '', page: 1 });
  const [result, setResult] = useState({ data: [], meta: { pages: 1 } });
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      api(`/notes?${toQuery({ ...q, limit: 9 })}`)
        .then((r) => { if (!cancelled) { setResult(r); setError(''); } })
        .catch((e) => { if (!cancelled) setError(e.message); });
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [q, reload]);

  const confirmDelete = async () => {
    try {
      await api(`/notes/${deleting.id}`, { method: 'DELETE' });
      setDeleting(null);
      if (result.data.length === 1 && q.page > 1) setQ({ ...q, page: q.page - 1 });
      else setReload((n) => n + 1);
    } catch (e) { setError(e.message); setDeleting(null); }
  };

  return (
    <section>
      <div className="page-head">
        <h1>Заметки</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}>Новая заметка</button>
      </div>
      <div className="filters">
        <input type="search" placeholder="Поиск по заметкам" value={q.search} aria-label="Поиск"
               onChange={(e) => setQ({ search: e.target.value, page: 1 })} />
      </div>
      {error && <p role="alert" className="error">{error}</p>}
      {result.data.length === 0 ? <p className="empty">Заметок нет. Нажмите «Новая заметка», чтобы записать мысль.</p> : (
        <div className="cards">
          {result.data.map((n) => (
            <article key={n.id} className="card">
              <h3>{n.title}</h3>
              <p className="card-text">{n.content}</p>
              <div className="row end">
                <button className="btn btn-ghost" onClick={() => setEditing(n)}>Изменить</button>
                <button className="btn btn-ghost danger" onClick={() => setDeleting(n)}>Удалить</button>
              </div>
            </article>
          ))}
        </div>
      )}
      <Pagination page={q.page} pages={result.meta.pages} onPage={(page) => setQ({ ...q, page })} />
      {editing && <NoteForm note={editing.id ? editing : null} onClose={() => setEditing(null)}
                            onSaved={() => { setEditing(null); setReload((n) => n + 1); }} />}
      {deleting && <ConfirmDialog title="Удалить заметку?" text={`«${deleting.title}» будет удалена.`}
                                  onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />}
    </section>
  );
}
