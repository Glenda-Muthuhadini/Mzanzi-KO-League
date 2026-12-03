import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
export default function Modal({ open, onClose, title, children }) {
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    if (open && !element.open) element.showModal();
    else if (!open && element.open) element.close();
  }, [open]);
  return <dialog ref={dialog} className="modal" aria-labelledby={titleId} onCancel={onClose} onClose={onClose}>
    <div className="section-heading"><h2 id={titleId}>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X /></button></div>{children}
  </dialog>;
}
