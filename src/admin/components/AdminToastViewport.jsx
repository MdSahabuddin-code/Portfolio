import { useAdminToastState } from "../context/AdminToastContext";

import "../styles/admin-toast.css";

const ICONS = {
  success: (
    <path d="M5 13l4 4L19 7" />
  ),
  error: (
    <>
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
      <circle cx="12" cy="12" r="9" />
    </>
  ),
  info: (
    <>
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
      <circle cx="12" cy="12" r="9" />
    </>
  ),
};

/**
 * Fixed-position toast viewport — mounted once in AdminLayout so every
 * Admin page can trigger a notification via `useAdminToast()` without
 * mounting its own stack.
 */
function AdminToastViewport() {
  const { toasts, dismissToast } = useAdminToastState();

  if (toasts.length === 0) return null;

  return (
    <div className="admin-toast-viewport" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`admin-toast admin-toast-${toast.type || "success"}`}
        >
          <span className="admin-toast-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {ICONS[toast.type] || ICONS.success}
            </svg>
          </span>

          <span className="admin-toast-message">{toast.message}</span>

          <button
            type="button"
            className="admin-toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

export default AdminToastViewport;
