import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

export function Layout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="header">
        <strong>Event Portal</strong>
        <nav aria-label="Main">
          {user.role === 'admin' && (
            <>
              <NavLink to="/admin/events">Manage events</NavLink>
              <NavLink to="/admin/categories">Categories</NavLink>
            </>
          )}
          <NavLink to="/events" end>
            Published events
          </NavLink>
          <NavLink to="/events/new">Create event</NavLink>
        </nav>
        <span className="header-user">
          {user.name}
          <button type="button" className="button" onClick={logout}>
            Log out
          </button>
        </span>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
