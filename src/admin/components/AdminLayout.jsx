
import { Outlet } from "react-router-dom";

import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

import { AdminNotificationProvider } from "../context/AdminNotificationContext";

import "../styles/admin-layout.css";

function AdminLayout() {
  return (
    <AdminNotificationProvider>
      <div className="admin-layout">
        <AdminSidebar />

        <div className="admin-main">
          <AdminHeader />

          <main className="admin-content">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminNotificationProvider>
  );
}

export default AdminLayout;
