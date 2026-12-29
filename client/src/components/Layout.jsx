import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

const USER_LINKS = [
  { to: '/events', label: 'Published events' },
  { to: '/events/new', label: 'Create event' },
];
const ADMIN_LINKS = [
  { to: '/admin/events', label: 'Manage events' },
  { to: '/admin/categories', label: 'Categories' },
  ...USER_LINKS,
];

export function Layout() {
  const { user, logout } = useAuth();
  // Only matters on small screens; on wide ones the CSS always shows the menu.
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = user.role === 'admin';

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <span className="brand">Event Portal</span>
          <button
            type="button"
            className="button button-small menu-button"
            aria-expanded={menuOpen}
            aria-controls="main-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            Menu
          </button>
          <div id="main-menu" className={menuOpen ? 'menu menu-open' : 'menu'}>
            <nav aria-label="Main">
              {(isAdmin ? ADMIN_LINKS : USER_LINKS).map(({ to, label }) => (
                <NavLink key={to} to={to} end onClick={() => setMenuOpen(false)}>
                  {label}
                </NavLink>
              ))}
            </nav>
            <div className="header-user">
              <span>{user.name}</span>
              <span className="badge">{isAdmin ? 'Admin' : 'User'}</span>
              <button type="button" className="button button-small" onClick={logout}>
                Log out
              </button>
            </div>
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
