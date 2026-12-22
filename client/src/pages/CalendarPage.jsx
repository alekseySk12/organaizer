import { useEffect, useMemo, useState } from 'react';
import { api, fieldErrors, toQuery } from '../api/client.js';
import Modal from '../components/Modal.jsx';
import Field from '../components/Field.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { fmtDate } from '../components/TaskList.jsx';

const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const mondayOf = (d) => addDays(startOfDay(d), -((d.getDay() + 6) % 7));
const sameDay = (a, b) => a.toDateString() === b.toDateString();
const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

function buildDays(anchor, view) {
  if (view === 'week') {
    const s = mondayOf(anchor);
    return Array.from({ length: 7 }, (_, i) => addDays(s, i));
  }
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const last = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  const start = mondayOf(first);
  const n = Math.round((addDays(mondayOf(last), 7) - start) / 86400000);
  return Array.from({ length: n }, (_, i) => addDays(start, i));
}

const toLocalInput = (d) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 16);
};

function EventForm({ event, day, onSaved, onClose }) {
  const defStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 9, 0);
  const [form, setForm] = useState({
    title: event?.title || '',
    description: event?.description || '',
    location: event?.location || '',
    startsAt: toLocalInput(event?.starts_at || defStart),
    endsAt: toLocalInput(event?.ends_at || new Date(defStart.getTime() + 3600000))
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setFormError('');
    const body = {
      title: form.title,
      description: form.description || null,
      location: form.location || null,
      startsAt: new Date(form.startsAt).toISOString(),
      endsAt: new Date(form.endsAt).toISOString()
    };
    try {
      await api(event ? `/events/${event.id}` : '/events', { method: event ? 'PUT' : 'POST', body });
      onSaved();
    } catch (err) {
      setErrors(fieldErrors(err));
      setFormError(err.message);
    }
  };

  return (
    <Modal title={event ? 'Редактирование события' : 'Новое событие'} onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <Field label="Название" error={errors.title}><input value={form.title} onChange={set('title')} autoFocus /></Field>
        <div className="grid2">
          <Field label="Начало" error={errors.startsAt}><input type="datetime-local" value={form.startsAt} onChange={set('startsAt')} /></Field>
          <Field label="Окончание" error={errors.endsAt}><input type="datetime-local" value={form.endsAt} onChange={set('endsAt')} /></Field>
        </div>
        <Field label="Место" error={errors.location}><input value={form.location} onChange={set('location')} /></Field>
        <Field label="Описание" error={errors.description}><textarea rows={3} value={form.description} onChange={set('description')} /></Field>
        {formError && !Object.keys(errors).length && <p className="error" role="alert">{formError}</p>}
        <div className="row end">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Отмена</button>
          <button className="btn btn-primary">Сохранить</button>
        </div>
      </form>
    </Modal>
  );
}

export default function CalendarPage() {
  const [anchor, setAnchor] = useState(new Date());
  const [view, setView] = useState('month');
  const [selected, setSelected] = useState(startOfDay(new Date()));
  const [events, setEvents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [reload, setReload] = useState(0);

  const days = useMemo(() => buildDays(anchor, view), [anchor, view]);

  useEffect(() => {
    const q = toQuery({ from: days[0].toISOString(), to: addDays(days[days.length - 1], 1).toISOString() });
    Promise.all([api(`/events?${q}&limit=200`), api(`/tasks?${q}&limit=50&sort=due`)])
      .then(([e, t]) => { setEvents(e.data); setTasks(t.data); setError(''); })
      .catch((e) => setError(e.message));
  }, [days, reload]);

  const shift = (dir) =>
    setAnchor(view === 'week'
      ? addDays(anchor, 7 * dir)
      : new Date(anchor.getFullYear(), anchor.getMonth() + dir, 1));

  const eventsOf = (d) => events.filter((e) => sameDay(new Date(e.starts_at), d));
  const tasksOf = (d) => tasks.filter((t) => t.due_date && sameDay(new Date(t.due_date), d));
  const title = anchor.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });

  const confirmDelete = async () => {
    try {
      await api(`/events/${deleting.id}`, { method: 'DELETE' });
      setDeleting(null);
      setReload((n) => n + 1);
    } catch (e) { setError(e.message); setDeleting(null); }
  };

  return (
    <section>
      <div className="page-head">
        <h1>Календарь</h1>
        <button className="btn btn-primary" onClick={() => setEditing({ event: null })}>Новое событие</button>
      </div>
      <div className="cal-bar">
        <button className="btn btn-ghost" onClick={() => shift(-1)} aria-label="Назад">‹</button>
        <strong className="cal-title">{title}</strong>
        <button className="btn btn-ghost" onClick={() => shift(1)} aria-label="Вперёд">›</button>
        <button className="btn btn-ghost" onClick={() => { setAnchor(new Date()); setSelected(startOfDay(new Date())); }}>Сегодня</button>
        <div className="seg" role="group" aria-label="Вид">
          <button className={view === 'month' ? 'on' : ''} onClick={() => setView('month')}>Месяц</button>
          <button className={view === 'week' ? 'on' : ''} onClick={() => setView('week')}>Неделя</button>
        </div>
      </div>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="cal-grid">
        {WEEKDAYS.map((w) => <div key={w} className="cal-wd">{w}</div>)}
        {days.map((d) => {
          const ev = eventsOf(d), tk = tasksOf(d);
          const other = view === 'month' && d.getMonth() !== anchor.getMonth();
          return (
            <button key={d.toISOString()} onClick={() => setSelected(d)}
                    className={`cal-cell ${other ? 'other' : ''} ${sameDay(d, new Date()) ? 'today' : ''} ${sameDay(d, selected) ? 'sel' : ''}`}>
              <span className="cal-num">{d.getDate()}</span>
              {ev.slice(0, 2).map((e) => <span key={`e${e.id}`} className="cal-chip ev">{e.title}</span>)}
              {tk.slice(0, 2).map((t) => <span key={`t${t.id}`} className={`cal-chip tk ${t.status === 'done' ? 'dn' : ''}`}>{t.title}</span>)}
              {ev.length + tk.length > 4 && <span className="cal-more">ещё {ev.length + tk.length - 4}</span>}
            </button>
          );
        })}
      </div>

      <section className="panel day-panel">
        <h2>{selected.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        {eventsOf(selected).length + tasksOf(selected).length === 0 && <p className="empty">На этот день ничего не запланировано.</p>}
        <ul className="list compact">
          {eventsOf(selected).map((e) => (
            <li key={`e${e.id}`} className="item">
              <div className="item-main">
                <div className="item-title">{e.title}</div>
                <div className="meta"><span>{fmtDate(e.starts_at)} – {fmtDate(e.ends_at)}</span>{e.location && <span>{e.location}</span>}</div>
              </div>
              <div className="item-actions">
                <button className="btn btn-ghost" onClick={() => setEditing({ event: e })}>Изменить</button>
                <button className="btn btn-ghost danger" onClick={() => setDeleting(e)}>Удалить</button>
              </div>
            </li>
          ))}
          {tasksOf(selected).map((t) => (
            <li key={`t${t.id}`} className="item">
              <div className="item-main">
                <div className="item-title">{t.title}</div>
                <div className="meta"><span className="tag">Срок задачи</span><span>{fmtDate(t.due_date)}</span></div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {editing && (
        <EventForm event={editing.event} day={selected} onClose={() => setEditing(null)}
                   onSaved={() => { setEditing(null); setReload((n) => n + 1); }} />
      )}
      {deleting && (
        <ConfirmDialog title="Удалить событие?" text={`«${deleting.title}» будет удалено.`}
                       onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
      )}
    </section>
  );
}
