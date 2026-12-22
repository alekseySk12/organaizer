import { useState } from 'react';
import { api, fieldErrors } from '../api/client.js';
import Modal from './Modal.jsx';
import Field from './Field.jsx';

// <input type="datetime-local"> работает в локальном времени
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function TaskForm({ task, categories, onSaved, onClose }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'todo',
    priority: String(task?.priority || 2),
    dueDate: toLocalInput(task?.due_date),
    categoryId: task?.category_id ? String(task.category_id) : '',
    tags: (task?.tags || []).join(', ')
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setFormError('');
    const body = {
      title: form.title,
      description: form.description || null,
      status: form.status,
      priority: Number(form.priority),
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      tags: form.tags.split(',').map((s) => s.trim()).filter(Boolean)
    };
    try {
      await api(task ? `/tasks/${task.id}` : '/tasks', { method: task ? 'PUT' : 'POST', body });
      onSaved();
    } catch (err) {
      setErrors(fieldErrors(err));
      setFormError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title={task ? 'Редактирование задачи' : 'Новая задача'} onClose={onClose}>
      <form onSubmit={submit} className="form" noValidate>
        <Field label="Название" error={errors.title}>
          <input value={form.title} onChange={set('title')} maxLength={200} autoFocus />
        </Field>
        <Field label="Описание" error={errors.description}>
          <textarea rows={3} value={form.description} onChange={set('description')} />
        </Field>
        <div className="grid2">
          <Field label="Статус" error={errors.status}>
            <select value={form.status} onChange={set('status')}>
              <option value="todo">К выполнению</option>
              <option value="in_progress">В работе</option>
              <option value="done">Выполнено</option>
            </select>
          </Field>
          <Field label="Приоритет" error={errors.priority}>
            <select value={form.priority} onChange={set('priority')}>
              <option value="3">Высокий</option>
              <option value="2">Средний</option>
              <option value="1">Низкий</option>
            </select>
          </Field>
          <Field label="Срок" error={errors.dueDate}>
            <input type="datetime-local" value={form.dueDate} onChange={set('dueDate')} />
          </Field>
          <Field label="Категория" error={errors.categoryId}>
            <select value={form.categoryId} onChange={set('categoryId')}>
              <option value="">Без категории</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Теги через запятую" error={errors.tags}>
          <input value={form.tags} onChange={set('tags')} placeholder="срочно, важно" />
        </Field>
        {formError && !Object.keys(errors).length && <p className="error" role="alert">{formError}</p>}
        <div className="row end">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Отмена</button>
          <button className="btn btn-primary" disabled={saving}>Сохранить</button>
        </div>
      </form>
    </Modal>
  );
}
