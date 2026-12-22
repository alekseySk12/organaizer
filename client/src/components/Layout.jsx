import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const LINKS = [
  { to: '/', label: 'Главная', end: true },
  { to: '/tasks', label: 'Задачи' },
  { to: '/calendar', label: 'Календарь' },
  { to: '/notes', label: 'Заметки' },
  { to: '/profile', label: 'Профиль' }
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user.role === 'admin' ? [...LINKS, { to: '/admin', label: 'Админ-панель' }] : LINKS;

  return (
    <div className="shell">
      <header className="topbar">
        <strong className="brand">Органайзер</strong>
        <span className="topbar-user">{user.name}</span>
        <button className="btn btn-ghost" onClick={() => { logout(); navigate('/login'); }}>
          Выйти
        </button>
      </header>
      <nav className="nav" aria-label="Основная навигация">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
