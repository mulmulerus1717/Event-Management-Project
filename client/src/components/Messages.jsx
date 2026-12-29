export function Loading({ text = 'Loading…' }) {
  return (
    <p className="message" role="status">
      {text}
    </p>
  );
}

export function EmptyMessage({ children }) {
  return <p className="message">{children}</p>;
}

export function ErrorMessage({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="notice notice-error" role="alert">
      <span>{error.message}</span>
      {onRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

/** Always rendered, because screen readers announce changes inside an existing region. */
export function SuccessMessage({ text }) {
  return (
    <div role="status" className={text ? 'notice notice-success' : undefined}>
      {text}
    </div>
  );
}
