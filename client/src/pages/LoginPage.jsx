import { useState } from 'react';
import { Navigate } from 'react-router';
import { FormField } from '../components/FormField.jsx';
import { ErrorMessage } from '../components/Messages.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function LoginPage() {
  const { user, isLoading, notice, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // "/" waits for the user to load, then opens the right page for the role.
  if (user || isLoading) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login({ username, password });
    } catch (loginError) {
      setError(loginError);
      setSubmitting(false);
    }
  }

  const fieldErrors = error?.errors ?? {};
  return (
    <main className="login">
      <div className="login-card">
        <h1 className="brand">Event Portal</h1>
        <div className="login-body">
          {notice && (
            <p className="notice notice-warning" role="alert">
              {notice}
            </p>
          )}
          <form onSubmit={handleSubmit}>
            <h2>Log in</h2>
            <FormField label="Username" error={fieldErrors.username}>
              {(field) => (
                <input
                  {...field}
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
              )}
            </FormField>
            <FormField label="Password" error={fieldErrors.password}>
              {(field) => (
                <input
                  {...field}
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              )}
            </FormField>
            <ErrorMessage error={error} />
            <button className="button button-primary" disabled={submitting}>
              {submitting ? 'Logging in…' : 'Log in'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
