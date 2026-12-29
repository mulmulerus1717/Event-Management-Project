import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { Clock } from './Clock.jsx';
import { Icon } from './Icon.jsx';

const USER_LINKS = [
  { to: '/events', label: 'Published events', icon: 'calendar' },
  { to: '/events/new', label: 'Create event', icon: 'plus' },
];
const ADMIN_LINKS = [
  { to: '/admin/events', label: 'Manage events', icon: 'table' },
  { to: '/admin/categories', label: 'Categories', icon: 'tree' },
  ...USER_LINKS,
];

export function Layout() {
  const { user, logout } = useAuth();
  // Only matters on small screens; on wide ones the CSS always shows the menu.
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = user.role === 'admin';

  return (
    <div className={menuOpen ? 'layout menu-open' : 'layout'}>
      <aside className="sidebar">
        <span className="brand">Event Portal</span>
        <button
          type="button"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          Menu
        </button>
        <nav id="main-menu" aria-label="Main">
          {(isAdmin ? ADMIN_LINKS : USER_LINKS).map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end onClick={() => setMenuOpen(false)}>
              <Icon name={icon} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="content">
        <header className="topbar">
          <Clock />
          <span className="avatar" aria-hidden="true">
            {user.name[0]}
          </span>
          <span className="account">
            <strong>{user.name}</strong>
            <span className="muted">{isAdmin ? 'Admin' : 'User'}</span>
          </span>
          <button type="button" className="button button-small" onClick={logout}>
            Log out
          </button>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
