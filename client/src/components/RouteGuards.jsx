import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorMessage, Loading } from './Messages.jsx';

const homeOf = (user) => (user.role === 'admin' ? '/admin/events' : '/events');

/** Pages for logged-in users. A refresh waits here until the user is loaded again. */
export function RequireUser() {
  const { user, isLoading, loadError, loadUser } = useAuth();
  if (user) return <Outlet />;
  if (!isLoading) return <Navigate to="/login" replace />;
  return (
    <main>{loadError ? <ErrorMessage error={loadError} onRetry={loadUser} /> : <Loading />}</main>
  );
}

/** Only for convenience: the server checks the role of every admin request itself. */
export function RequireAdmin() {
  const { user } = useAuth();
  return user.role === 'admin' ? <Outlet /> : <Navigate to={homeOf(user)} replace />;
}

export function RedirectHome() {
  const { user } = useAuth();
  return <Navigate to={homeOf(user)} replace />;
}
