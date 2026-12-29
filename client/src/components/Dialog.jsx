import { useId, useLayoutEffect, useRef } from 'react';

/** Uses the browser's <dialog>, which keeps keyboard focus inside and closes with Escape. */
export function Dialog({ title, wide = false, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  // A layout effect runs its cleanup while the element still exists. Closing it then
  // returns the focus to the button that opened the dialog.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // React's StrictMode closes and reopens the dialog once; ignore that "close" event.
  const handleClose = () => {
    if (!ref.current?.open) onClose();
  };

  return (
    <dialog ref={ref} className={wide ? 'wide' : undefined} aria-labelledby={titleId} onClose={handleClose}>
      <div className="dialog-header">
        <h2 id={titleId}>{title}</h2>
        {/* First in a long dialog, so focus starts at the top and Close is always visible. */}
        {wide && (
          <button type="button" className="button button-small" onClick={onClose}>
            Close
          </button>
        )}
      </div>
      {children}
    </dialog>
  );
}
