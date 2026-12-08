import { useEffect } from "react";

import "../styles/admin-shared.css";

/**
 * Themed replacement for `window.confirm()` — used wherever the admin needs
 * a yes/no decision (logout, delete, etc.) so the prompt matches the rest
 * of the workspace instead of the browser's default system dialog. Reuses
 * the shared animated-border `.admin-modal` shell for visual consistency
 * with every other popup in the app.
 */
function AdminConfirmModal({
  open,
  title = "Are you sure?",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  danger = false,
  loading = false,
}) {
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (e) => {
      if (e.key === "Escape" && !loading) onCancel?.();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="admin-modal-overlay"
      onClick={() => !loading && onCancel?.()}
    >
      <div
        className="admin-modal admin-modal-small admin-confirm-modal"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-modal-title"
      >
        <div className="admin-confirm-modal-icon" data-danger={danger}>
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </div>

        <h3 id="admin-confirm-modal-title">{title}</h3>
        {message && <p className="admin-confirm-modal-message">{message}</p>}

        <div className="admin-modal-footer admin-confirm-modal-footer">
          <div className="admin-modal-footer-actions">
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={onCancel}
              disabled={loading}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              className={danger ? "admin-btn-danger" : "admin-btn-primary"}
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? "Please wait…" : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminConfirmModal;
