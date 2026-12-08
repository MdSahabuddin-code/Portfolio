import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

const AdminToastContext = createContext(null);

let idCounter = 0;

/**
 * App-wide toast notification system for the Admin area. Any CRUD action
 * (add / update / delete) across every Admin page can call
 * `showToast(message, type)` via `useAdminToast()` to surface a consistent,
 * professional confirmation without re-implementing its own banner.
 */
export function AdminToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const showToast = useCallback(
    (message, type = "success", duration = 4000) => {
      idCounter += 1;
      const id = idCounter;

      setToasts((prev) => [...prev, { id, message, type }]);

      const timer = setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
        timers.current.delete(id);
      }, duration);

      timers.current.set(id, timer);

      return id;
    },
    []
  );

  const value = useMemo(
    () => ({ toasts, showToast, dismissToast }),
    [toasts, showToast, dismissToast]
  );

  return (
    <AdminToastContext.Provider value={value}>
      {children}
    </AdminToastContext.Provider>
  );
}

export function useAdminToast() {
  const context = useContext(AdminToastContext);

  if (!context) {
    throw new Error("useAdminToast must be used within an AdminToastProvider");
  }

  // Expose just `showToast` to callers — the viewport reads `toasts` itself.
  return context.showToast;
}

export function useAdminToastState() {
  const context = useContext(AdminToastContext);

  if (!context) {
    throw new Error(
      "useAdminToastState must be used within an AdminToastProvider"
    );
  }

  return context;
}
