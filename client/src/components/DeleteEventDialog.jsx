import { useState } from 'react';
import { Dialog } from './Dialog.jsx';
import { ErrorMessage } from './Messages.jsx';

/** With "askMode" (admin) the kind of delete must be chosen; otherwise it is a yes/no question. */
export function DeleteEventDialog({ event, askMode = false, onDelete, onClose }) {
  const [mode, setMode] = useState(askMode ? null : 'temporary');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault();
    setDeleting(true);
    setError(null);
    try {
      await onDelete(mode);
    } catch (deleteError) {
      setError(deleteError);
      setDeleting(false);
    }
  }

  return (
    <Dialog title={`Delete "${event.title}"?`} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {askMode ? (
          <DeleteModeChoice event={event} mode={mode} onChange={setMode} />
        ) : (
          <p>The event will no longer be visible to anyone except administrators.</p>
        )}
        <ErrorMessage error={error} />
        <div className="actions">
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button button-danger" disabled={!mode || deleting}>
            {deleting ? 'Deleting…' : mode === 'permanent' ? 'Delete permanently' : 'Delete'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function DeleteModeChoice({ event, mode, onChange }) {
  const alreadyDeleted = event.status === 'deleted';
  return (
    <>
      <fieldset>
        <legend>How should it be deleted?</legend>
        <label className="choice">
          <input
            type="radio"
            name="mode"
            checked={mode === 'temporary'}
            disabled={alreadyDeleted}
            onChange={() => onChange('temporary')}
          />
          <span>
            <strong>Temporary</strong>
            {alreadyDeleted ? ' (already done)' : ': hide the event but keep its data and photos'}
          </span>
        </label>
        <label className="choice">
          <input
            type="radio"
            name="mode"
            checked={mode === 'permanent'}
            onChange={() => onChange('permanent')}
          />
          <span>
            <strong>Permanent</strong>: remove the event, its data and its photos
          </span>
        </label>
      </fieldset>
      {mode === 'permanent' && (
        <p className="notice notice-error" role="alert">
          Warning: this cannot be undone. The event and all its photos will be lost.
        </p>
      )}
    </>
  );
}
