import { useId } from 'react';

/**
 * Connects a label, hint and error to one input. The child is a function that receives
 * the props for the input: <FormField label="Title">{(field) => <input {...field} />}</FormField>
 */
export function FormField({ label, hint, error, children }) {
  const id = useId();
  const field = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': `${id}-hint ${id}-error`,
  };

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children(field)}
      <p id={`${id}-hint`} className="hint">
        {hint}
      </p>
      <p id={`${id}-error`} className="field-error" role="alert">
        {error}
      </p>
    </div>
  );
}
