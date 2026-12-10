
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const AdminAuthContext = createContext(null);

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshAdmin = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/api/auth/me`, {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        setAdmin(null);
        return null;
      }

      const result = await response.json();

      if (!result.success || !result.data) {
        setAdmin(null);
        return null;
      }

      setAdmin(result.data);
      return result.data;
    } catch (error) {
      console.error("Admin authentication failed:", error);
      setAdmin(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
        });

        if (!response.ok) {
          if (mounted) setAdmin(null);
          return;
        }

        const result = await response.json();

        if (mounted) {
          setAdmin(
            result.success && result.data ? result.data : null
          );
        }
      } catch (error) {
        console.error("Admin session verification failed:", error);

        if (mounted) setAdmin(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initializeAuth();

    return () => {
      mounted = false;
    };
  }, []);

  const isSuperAdmin = admin?.role === "super_admin";

  const hasPermission = useCallback(
    (permission) => {
      if (!admin) return false;
      if (admin.role === "super_admin") return true;

      return admin.permissions?.includes(permission) || false;
    },
    [admin]
  );

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        isSuperAdmin,
        hasPermission,
        refreshAdmin,
        setAdmin,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error(
      "useAdminAuth must be used inside AdminAuthProvider."
    );
  }

  return context;
}
