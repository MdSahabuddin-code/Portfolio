
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import AdminToastViewport from "./AdminToastViewport";
import { AdminThemeProvider, useAdminTheme } from "../context/AdminThemeContext";
import { AdminToastProvider } from "../context/AdminToastContext";
import BackToTop from "../../components/BackToTop";

import "../styles/admin-layout.css";
import "../styles/admin-theme.css";

function AdminLayoutShell() {
  const location = useLocation();
  const { theme } = useAdminTheme();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close the mobile drawer automatically on every navigation so it never
  // stays open after the admin taps a link.
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Keep the browser tab clearly labelled while inside the admin area.
  useEffect(() => {
    document.title = "S-DevWorks Admin";
  }, []);

  const layoutClassName = `admin-layout ${collapsed ? "sidebar-collapsed" : ""}`;

  return (
    <div className={layoutClassName} data-theme={theme}>
      <AdminSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onToggleCollapsed={() => setCollapsed((prev) => !prev)}
      />

      <div className="admin-main">
        <AdminHeader onToggleMobile={() => setMobileOpen((prev) => !prev)} />

        <main className="admin-content">
          <Outlet />
        </main>
      </div>

      <BackToTop />
      <AdminToastViewport />
    </div>
  );
}

// The theme provider wraps the shell so every admin page (dashboard,
// projects, categories, settings, ...) can read/toggle the persisted
// dark/light preference via useAdminTheme(). The toast provider sits
// alongside it so any page can fire a CRUD confirmation via
// useAdminToast().
function AdminLayout() {
  return (
    <AdminThemeProvider>
      <AdminToastProvider>
        <AdminLayoutShell />
      </AdminToastProvider>
    </AdminThemeProvider>
  );
}

export default AdminLayout;
