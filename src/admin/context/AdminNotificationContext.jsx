
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const AdminNotificationContext = createContext(null);

export function AdminNotificationProvider({ children }) {
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((message, type = "info") => {
    setNotification({
      id: Date.now(),
      message,
      type,
    });
  }, []);

  const dismissNotification = useCallback(() => {
    setNotification(null);
  }, []);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 4000);

    return () => clearTimeout(timer);
  }, [notification]);

  return (
    <AdminNotificationContext.Provider value={{ showNotification }}>
      {children}

      {notification && (
        <div
          className={`admin-notification admin-notification-${notification.type}`}
          role="alert"
        >
          <span className="admin-notification-message">
            {notification.message}
          </span>

          <button
            type="button"
            className="admin-notification-close"
            onClick={dismissNotification}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}
    </AdminNotificationContext.Provider>
  );
}

export function useAdminNotification() {
  const context = useContext(AdminNotificationContext);

  if (!context) {
    throw new Error(
      "useAdminNotification must be used inside AdminNotificationProvider"
    );
  }

  return context;
}
