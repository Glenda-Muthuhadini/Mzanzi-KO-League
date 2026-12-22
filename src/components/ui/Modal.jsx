import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import Button from './Button';

export default function Modal({ title, submitLabel, onSubmit, onClose, children }) {
  const dialog = useRef(null);
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    element.querySelector('input, textarea')?.focus();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      if (await onSubmit(fields)) onClose();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="modal management-modal"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="section-heading">
        <h2 id={titleId}>{title}</h2>
        <button className="icon-button" disabled={busy} onClick={onClose} aria-label="Close dialog">
          <X size={18} />
        </button>
      </div>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>{children}</fieldset>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <div className="ko-buttons">
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : submitLabel}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
