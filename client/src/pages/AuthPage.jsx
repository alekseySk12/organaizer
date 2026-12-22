import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { fieldErrors } from '../api/client.js';
import Field from '../components/Field.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setFormError('');
    try {
      if (isRegister) await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setErrors(fieldErrors(err));
      setFormError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <form className="auth-card form" onSubmit={submit} noValidate>
        <h1>{isRegister ? 'Создать аккаунт' : 'Вход в Органайзер'}</h1>
        {isRegister && (
          <Field label="Имя" error={errors.name}>
            <input value={form.name} onChange={set('name')} autoComplete="name" autoFocus />
          </Field>
        )}
        <Field label="Email" error={errors.email}>
          <input type="email" value={form.email} onChange={set('email')} autoComplete="email" autoFocus={!isRegister} />
        </Field>
        <Field label={isRegister ? 'Пароль (не короче 8 символов)' : 'Пароль'} error={errors.password}>
          <input type="password" value={form.password} onChange={set('password')}
                 autoComplete={isRegister ? 'new-password' : 'current-password'} />
        </Field>
        {formError && !Object.keys(errors).length && <p className="error" role="alert">{formError}</p>}
        <button className="btn btn-primary" disabled={busy}>{isRegister ? 'Зарегистрироваться' : 'Войти'}</button>
        <p className="auth-switch">
          {isRegister
            ? <>Уже есть аккаунт? <Link to="/login">Войти</Link></>
            : <>Нет аккаунта? <Link to="/register">Зарегистрироваться</Link></>}
        </p>
      </form>
    </div>
  );
}
