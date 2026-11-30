import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// Persisted in this browser's localStorage so an admin who returns after
// days/weeks/months on the same machine/browser sees the theme they left
// off with. New/never-chosen browsers always default to dark.
const STORAGE_KEY = "sdevworks_admin_theme";
const DEFAULT_THEME = "dark";

function readStoredTheme() {
  if (typeof window === "undefined") {
    return DEFAULT_THEME;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);

    return stored === "light" || stored === "dark" ? stored : DEFAULT_THEME;
  } catch {
    // Storage may be unavailable (e.g. privacy mode) — fall back silently.
    return DEFAULT_THEME;
  }
}

const AdminThemeContext = createContext(null);

export function AdminThemeProvider({ children }) {
  const [theme, setTheme] = useState(readStoredTheme);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage write failures — the theme still applies for this
      // session even if it can't be remembered for next time.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme, isDark: theme === "dark" }),
    [theme, toggleTheme]
  );

  return (
    <AdminThemeContext.Provider value={value}>
      {children}
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  const context = useContext(AdminThemeContext);

  if (!context) {
    throw new Error("useAdminTheme must be used within an AdminThemeProvider");
  }

  return context;
}
