
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import AdminConfirmModal from "./AdminConfirmModal";

import "../styles/admin-header.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

function AdminHeader({ onToggleMobile }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const pageTitles = {
    "/admin": "Dashboard",
    "/admin/projects": "Projects",
    "/admin/categories": "Categories",
    "/admin/team": "Team Members",
    "/admin/media": "Media Library",
    "/admin/settings": "Settings",
    "/admin/contactus": "Contact Us",
    "/admin/emails": "Emails",
    "/admin/emails/sender": "Sender Email",
    "/admin/emails/receivers": "Receiver Email",
    "/admin/system-check": "System Check",
  };

  const currentTitle = pageTitles[location.pathname] || "Admin";

  async function handleLogout() {
    setShowLogoutConfirm(true);
  }

  async function confirmLogout() {
    try {
      setLoggingOut(true);

      const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Logout failed.");
      }

      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Admin logout failed:", error);

      window.alert(
        "Unable to logout because the server could not be reached. Please try again."
      );
    } finally {
      setLoggingOut(false);
      setShowLogoutConfirm(false);
    }
  }

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          type="button"
          className="admin-header-hamburger"
          onClick={onToggleMobile}
          aria-label="Toggle navigation menu"
        >
          <span />
          <span />
          <span />
        </button>

        <div className="admin-header-text">
          <div className="admin-header-breadcrumb">
            <span>ADMIN</span>
            <span className="admin-breadcrumb-separator">/</span>
            <span className="admin-breadcrumb-current">
              {currentTitle}
            </span>
          </div>

          <h1 className="admin-header-title">
            {currentTitle}
          </h1>
        </div>
      </div>

      <div className="admin-header-right">
        <div className="admin-header-status">
          <span className="admin-header-status-dot" />
          <span>Workspace Active</span>
        </div>

        <div className="admin-header-divider" />

        <div className="admin-header-profile">
          <div className="admin-profile-avatar">S</div>

          <div className="admin-profile-info">
            <span className="admin-profile-name">
              Administrator
            </span>

            <span className="admin-profile-role">
              SUPER ADMIN
            </span>
          </div>
        </div>

        <button
          type="button"
          className="admin-logout-button"
          onClick={handleLogout}
          disabled={loggingOut}
          title="Logout"
        >
          <span className="admin-logout-button-icon">
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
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
          </span>
          <span>{loggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>

      <AdminConfirmModal
        open={showLogoutConfirm}
        title="Log out of Admin?"
        message="Are you sure you want to logout from the S-DevWorks Admin Dashboard?"
        confirmLabel="Logout"
        cancelLabel="Stay logged in"
        danger
        loading={loggingOut}
        onConfirm={confirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </header>
  );
}

export default AdminHeader;
