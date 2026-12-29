import { useEffect } from 'react';

const FLOATING_MS = 6000;

export function Loading({ text = 'Loading…' }) {
  return (
    <p className="message" role="status">
      {text}
    </p>
  );
}

export function EmptyMessage({ children }) {
  return <p className="message message-empty">{children}</p>;
}

export function ErrorMessage({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="notice notice-error" role="alert">
      <span>{error.message}</span>
      {onRetry && (
        <button type="button" className="button button-small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

/**
 * "floating" shows the message at the bottom of the screen for a few seconds, so it is seen
 * at any scroll position. Otherwise it stays in place until closed. The outer element is
 * always there, because screen readers announce changes inside existing ones.
 */
export function SuccessMessage({ text, onChange, floating = false }) {
  useEffect(() => {
    if (!text || !floating) return undefined;
    const timer = setTimeout(() => onChange(''), FLOATING_MS);
    return () => clearTimeout(timer);
  }, [text, floating, onChange]);

  return (
    <div role="status" className={floating ? 'floating' : undefined}>
      {text && (
        <div className="notice notice-success">
          <span>{text}</span>
          <button type="button" className="button button-small" onClick={() => onChange('')}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}
