
import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

import logo from "../../assets/logo/S-DevWorks-Initial.webp";
import AdminConfirmModal from "./AdminConfirmModal";

import "../styles/admin-sidebar.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ICONS = {
  dashboard: (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  ),
  projects: (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M3 12h18" />
    </svg>
  ),
  categories: (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 2 2 8.5l9 4.5 9-4.5L11 2z" />
      <path d="M2 13l9 4.5 9-4.5" />
      <path d="M2 17.5 11 22l9-4.5" />
    </svg>
  ),
  team: (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <circle cx="17.5" cy="7.5" r="2.3" />
      <path d="M16 14.2c2.9.4 5 2.4 5 5.3" />
    </svg>
  ),
  services: (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a4 4 0 0 0-5.6 5.6L3 18l3 3 6.1-6.1a4 4 0 0 0 5.6-5.6l-2.6 2.6-2-2z" />
    </svg>
  ),
  media: (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.7" />
      <path d="m3 16 5-5 4 4 4-4.5L21 16" />
    </svg>
  ),
  contact: (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 3h3l1.6 5-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 5 1.6v3a2 2 0 0 1-2.2 2A17 17 0 0 1 2.5 5.2 2 2 0 0 1 4.5 3z" />
    </svg>
  ),
  emails: (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="m3 6.5 9 6.5 9-6.5" />
    </svg>
  ),
  systemCheck: (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12h3.5l2-6 4 12 2-9 1.5 3H22" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l1.9-1.3-2-3.4-2.2.7a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.5 2.4a7.6 7.6 0 0 0-2.6 1.5l-2.2-.7-2 3.4L4.6 10.5a7.6 7.6 0 0 0 0 3L2.7 14.8l2 3.4 2.2-.7a7.6 7.6 0 0 0 2.6 1.5L10 21.5h4l.5-2.4a7.6 7.6 0 0 0 2.6-1.5l2.2.7 2-3.4z" />
    </svg>
  ),
};

const NAVIGATION = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/admin",
        icon: "dashboard",
      },
    ],
  },
  {
    title: "WORKSPACE",
    items: [
      {
        name: "Projects",
        path: "/admin/projects",
        icon: "projects",
      },
      {
        name: "Categories",
        path: "/admin/categories",
        icon: "categories",
      },
      {
        name: "Team Members",
        path: "/admin/team",
        icon: "team",
      },
      {
        name: "Services",
        path: "/admin/services",
        icon: "services",
      },
      {
        name: "Media Library",
        path: "/admin/media",
        icon: "media",
      },
      {
        name: "Contact Us",
        path: "/admin/contactus",
        icon: "contact",
      },
      {
        name: "Emails",
        path: "/admin/emails",
        icon: "emails",
        children: [
          { name: "Sender Email", path: "/admin/emails/sender" },
          { name: "Receiver Email", path: "/admin/emails/receivers" },
        ],
      },
    ],
  },
  {
    title: "PLATFORM",
    items: [
      {
        name: "System Check",
        path: "/admin/system-check",
        icon: "systemCheck",
      },
    ],
  },
  {
    title: "PREFERENCES",
    items: [
      {
        name: "Settings",
        path: "/admin/settings",
        icon: "settings",
      },
    ],
  },
];

const GROUP_COLLAPSE_STORAGE_KEY = "admin-sidebar-collapsed-groups";

// Admin sidebar — supports a desktop collapse (icon-only rail) and a
// mobile slide-in drawer, both driven by state lifted into AdminLayout so
// the header's hamburger/collapse buttons can control the same instance.
function AdminSidebar({ collapsed, mobileOpen, onCloseMobile, onToggleCollapsed }) {
  const location = useLocation();
  const navigate = useNavigate();

  const defaultExpanded = NAVIGATION.flatMap((group) => group.items)
    .filter((item) => item.children?.some((child) => location.pathname.startsWith(child.path)))
    .map((item) => item.path);

  const [expandedPaths, setExpandedPaths] = useState(defaultExpanded);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(GROUP_COLLAPSE_STORAGE_KEY) || "[]");
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  });

  function toggleGroup(title) {
    setCollapsedGroups((prev) => {
      const next = prev.includes(title)
        ? prev.filter((t) => t !== title)
        : [...prev, title];

      localStorage.setItem(GROUP_COLLAPSE_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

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

  function toggleExpanded(path) {
    setExpandedPaths((prev) =>
      prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path]
    );
  }

  const asideClassName = [
    "admin-sidebar",
    collapsed ? "is-collapsed" : "",
    mobileOpen ? "is-mobile-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {mobileOpen && (
        <div className="admin-sidebar-backdrop" onClick={onCloseMobile} />
      )}

      <aside className={asideClassName}>
        {/* COLLAPSE / EXPAND TOGGLE — attached to the sidebar's edge, shown
            on tablet/desktop/8K; hidden on mobile where the header hamburger
            drives the slide-in drawer instead. */}
        <button
          type="button"
          className="admin-sidebar-collapse-toggle"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "›" : "‹"}
        </button>

        {/* BRAND */}
        <div className="admin-sidebar-brand">
          <div className="admin-brand-mark">
            <img src={logo} alt="S-DevWorks Logo" />
          </div>

          <div className="admin-brand-text">
            <h2>S-DEVWORKS</h2>
            <span>ADMINISTRATION</span>
          </div>
        </div>

        <div className="admin-sidebar-divider" />

        {/* NAVIGATION */}
        <nav className="admin-sidebar-navigation">
          {NAVIGATION.map((group) => {
            const isCollapsible = group.title !== "OVERVIEW";
            const isGroupCollapsed = isCollapsible && collapsedGroups.includes(group.title);

            return (
              <div className="admin-nav-group" key={group.title}>
                {isCollapsible ? (
                  <button
                    type="button"
                    className="admin-nav-heading admin-nav-heading-toggle"
                    onClick={() => toggleGroup(group.title)}
                    aria-expanded={!isGroupCollapsed}
                    title={isGroupCollapsed ? `Expand ${group.title}` : `Collapse ${group.title}`}
                  >
                    <span>{group.title}</span>
                    <span className={`admin-nav-heading-caret ${isGroupCollapsed ? "is-collapsed" : ""}`}>
                      <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </span>
                  </button>
                ) : (
                  <span className="admin-nav-heading">{group.title}</span>
                )}

                <div className={`admin-nav-group-items ${isGroupCollapsed ? "is-collapsed" : ""}`}>
                  {group.items.map((item) => {
                    const hasChildren = Boolean(item.children?.length);
                    const isExpanded = expandedPaths.includes(item.path);
                    const isParentActive =
                      hasChildren && item.children.some((child) => location.pathname.startsWith(child.path));

                    if (hasChildren) {
                      return (
                        <div className="admin-nav-item-group" key={item.path}>
                          <button
                            type="button"
                            className={`admin-nav-link admin-nav-parent ${isParentActive ? "active" : ""}`}
                            onClick={() => toggleExpanded(item.path)}
                            aria-expanded={isExpanded}
                          >
                            <span className="admin-nav-icon">{ICONS[item.icon]}</span>
                            <span>{item.name}</span>
                            <span className={`admin-nav-caret ${isExpanded ? "is-open" : ""}`}>▾</span>
                          </button>

                          {isExpanded && (
                            <div className="admin-nav-children">
                              {item.children.map((child) => (
                                <NavLink
                                  to={child.path}
                                  className={({ isActive }) =>
                                    `admin-nav-link admin-nav-child ${isActive ? "active" : ""}`
                                  }
                                  key={child.path}
                                  onClick={onCloseMobile}
                                >
                                  <span>{child.name}</span>
                                </NavLink>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    }

                    return (
                      <NavLink
                        to={item.path}
                        end={item.path === "/admin"}
                        className={({ isActive }) =>
                          `admin-nav-link ${isActive ? "active" : ""}`
                        }
                        key={item.path}
                        onClick={onCloseMobile}
                      >
                        <span className="admin-nav-icon">{ICONS[item.icon]}</span>
                        <span>{item.name}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* BOTTOM */}
        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-status">
            <span className="admin-status-dot" />
            <span>System Online</span>
          </div>

          <div className="admin-sidebar-version">S-DEVWORKS ADMIN · V1.0</div>

          <button
            type="button"
            className="admin-sidebar-logout"
            onClick={handleLogout}
            disabled={loggingOut}
            title="Logout"
          >
            <span className="admin-sidebar-logout-icon">
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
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
      </aside>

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
    </>
  );
}

export default AdminSidebar;
