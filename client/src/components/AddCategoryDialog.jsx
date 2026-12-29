import { useState } from 'react';
import { createCategory } from '../api/portalApi.js';
import { Dialog } from './Dialog.jsx';
import { FormField } from './FormField.jsx';
import { ErrorMessage } from './Messages.jsx';

/** "parent" is null for a root category. */
export function AddCategoryDialog({ parent, onCreated, onClose }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      onCreated((await createCategory({ name, parentId: parent?.id ?? null })).data);
    } catch (createError) {
      setError(createError);
      setSaving(false);
    }
  }

  return (
    <Dialog title={parent ? `Add a category to "${parent.name}"` : 'Add a root category'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <FormField label="Name" error={error?.errors.name}>
          {(field) => (
            <input
              {...field}
              value={name}
              maxLength={100}
              required
              autoFocus
              onChange={(event) => setName(event.target.value)}
            />
          )}
        </FormField>
        {!error?.errors.name && <ErrorMessage error={error} />}
        <div className="actions">
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button button-primary" disabled={saving}>
            {saving ? 'Adding…' : 'Add category'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
