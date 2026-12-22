import { useState } from 'react';
import { api, fieldErrors } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Field from '../components/Field.jsx';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [nameState, setNameState] = useState({ errors: {}, msg: '', ok: false });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pwState, setPwState] = useState({ errors: {}, msg: '', ok: false });

  const saveName = async (e) => {
    e.preventDefault();
    try {
      setUser(await api('/users/me', { method: 'PATCH', body: { name } }));
      setNameState({ errors: {}, msg: 'Имя сохранено', ok: true });
    } catch (err) {
      setNameState({ errors: fieldErrors(err), msg: err.message, ok: false });
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    try {
      await api('/users/me/password', { method: 'PATCH', body: pw });
      setPw({ currentPassword: '', newPassword: '' });
      setPwState({ errors: {}, msg: 'Пароль изменён', ok: true });
    } catch (err) {
      setPwState({ errors: fieldErrors(err), msg: err.message, ok: false });
    }
  };

  return (
    <section>
      <div className="page-head"><h1>Профиль</h1></div>
      <div className="dash">
        <form className="panel form" onSubmit={saveName} noValidate>
          <h2>Данные</h2>
          <p className="meta"><span>{user.email}</span></p>
          <Field label="Имя" error={nameState.errors.name}>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          {nameState.msg && <p className={nameState.ok ? 'ok' : 'error'} role="status">{nameState.msg}</p>}
          <button className="btn btn-primary">Сохранить</button>
        </form>
        <form className="panel form" onSubmit={savePassword} noValidate>
          <h2>Смена пароля</h2>
          <Field label="Текущий пароль" error={nameState.errors.currentPassword || pwState.errors.currentPassword}>
            <input type="password" autoComplete="current-password" value={pw.currentPassword}
                   onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          </Field>
          <Field label="Новый пароль (не короче 8 символов)" error={pwState.errors.newPassword}>
            <input type="password" autoComplete="new-password" value={pw.newPassword}
                   onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          </Field>
          {pwState.msg && <p className={pwState.ok ? 'ok' : 'error'} role="status">{pwState.msg}</p>}
          <button className="btn btn-primary">Изменить пароль</button>
        </form>
      </div>
    </section>
  );
}
