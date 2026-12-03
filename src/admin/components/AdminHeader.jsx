
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import "../styles/admin-header.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

function AdminHeader() {
  const location = useLocation();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [admin, setAdmin] = useState({
    name: "Administrator",
    email: "",
  });

  const pageTitles = {
    "/admin": "Dashboard",
    "/admin/projects": "Projects",
    "/admin/categories": "Categories",
    "/admin/team": "Team Members",
    "/admin/media": "Media Library",
    "/admin/settings": "Settings",
    "/admin/emails": "Emails",
  };

  const currentTitle = pageTitles[location.pathname] || "Admin";

  // ========================================
  // FETCH CURRENT ADMIN PROFILE
  // ========================================

  useEffect(() => {
    let active = true;

    const fetchAdminProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          credentials: "include",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          return;
        }

        if (active) {
          setAdmin({
            name: result.data.name || "Administrator",
            email: result.data.email || "",
          });
        }
      } catch (error) {
        console.error("Unable to load admin profile:", error);
      }
    };

    fetchAdminProfile();

    const handleProfileUpdate = (event) => {
      if (event.detail) {
        setAdmin({
          name: event.detail.name || "Administrator",
          email: event.detail.email || "",
        });
      }
    };

    window.addEventListener(
      "admin-profile-updated",
      handleProfileUpdate
    );

    return () => {
      active = false;

      window.removeEventListener(
        "admin-profile-updated",
        handleProfileUpdate
      );
    };
  }, []);

  // ========================================
  // LOGOUT
  // ========================================

  async function handleLogout() {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout from the S-DevWorks Admin Dashboard?"
    );

    if (!confirmLogout) {
      return;
    }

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
    }
  }

  return (
    <header className="admin-header">
      <div className="admin-header-left">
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

      <div className="admin-header-right">
        <div className="admin-header-status">
          <span className="admin-header-status-dot" />
          <span>Workspace Active</span>
        </div>

        <div className="admin-header-divider" />

        <div className="admin-header-profile">
          <div className="admin-profile-avatar">
            {admin.name.charAt(0).toUpperCase() || "A"}
          </div>

          <div className="admin-profile-info">
            <span className="admin-profile-name">
              {admin.name}
            </span>

            <span className="admin-profile-role">
              {admin.email || "SUPER ADMIN"}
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
          <span>↪</span>
          <span>{loggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>
    </header>
  );
}

export default AdminHeader;
