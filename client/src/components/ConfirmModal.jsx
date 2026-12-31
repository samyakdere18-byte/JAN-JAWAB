import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function ConfirmModal({
  open,
  title,
  kicker = 'Read-back confirmation',
  description,
  children,
  confirmLabel = 'Confirm and save',
  cancelLabel = 'Cancel',
  tone = 'primary',
  busy = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = e => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="jj-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="jj-modal-title" onClick={onCancel}>
      <div className="jj-modal" onClick={e => e.stopPropagation()}>
        <div className="jj-modal-head">
          <div>
            <p className="jj-kicker">{kicker}</p>
            <h2 id="jj-modal-title">{title}</h2>
          </div>
          <button className="jj-icon-btn" onClick={onCancel} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        {description && <p className="jj-modal-desc">{description}</p>}
        {children && <div className="jj-modal-body">{children}</div>}
        <div className="jj-modal-actions">
          <button type="button" className="jj-btn jj-btn-ghost" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`jj-btn ${tone === 'danger' ? 'jj-btn-danger' : 'jj-btn-accent'}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Saving…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
