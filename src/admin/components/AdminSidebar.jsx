
import { NavLink } from "react-router-dom";

import logo from "../../assets/logo/S-DevWorks-initial.png";

import { useAdminAuth } from "../context/AdminAuthContext";

import "../styles/admin-sidebar.css";

function AdminSidebar() {
  const { isSuperAdmin, hasPermission } = useAdminAuth();

  const navigation = [
    {
      title: "OVERVIEW",
      items: [
        {
          name: "Dashboard",
          path: "/admin",
          icon: "◫",
          allowed: true,
        },
      ],
    },
    {
      title: "WORKSPACE",
      items: [
        {
          name: "Projects",
          path: "/admin/projects",
          icon: "▧",
          permission: "projects:view",
        },
        {
          name: "Client Chronicles",
          path: "/admin/client-stories",
          icon: "▣",
          permission: "client_stories:view",
        },
        {
          name: "Categories",
          path: "/admin/categories",
          icon: "◈",
          permission: "categories:view",
        },
        {
          name: "Team Members",
          path: "/admin/team",
          icon: "♙",
          permission: "team_members:view",
        },
        {
          name: "Media Library",
          path: "/admin/media",
          icon: "▤",
          permission: "media:view",
        },
        {
          name: "Emails",
          path: "/admin/emails",
          icon: "✉",
          permission: "contacts:view",
        },
        {
          name: "SEO Management",
          path: "/admin/seo",
          icon: "⌕",
          permission: "seo:view",
        },
      ],
    },
    {
      title: "SYSTEM",
      items: [
        {
          name: "Admin Users",
          path: "/admin/users",
          icon: "♟",
          permission: "admin_users:view",
        },
        {
          name: "Activity Log",
          path: "/admin/activity-logs",
          icon: "◷",
          allowed: isSuperAdmin,
        },
        {
          name: "System Health",
          path: "/admin/system-health",
          icon: "⌁",
          permission: "system:view",
        },
        {
          name: "Maintenance Mode",
          path: "/admin/maintenance",
          icon: "⚒",
          permission: "maintenance:view",
        },
      ],
    },
    {
      title: "PREFERENCES",
      items: [
        {
          name: "Settings",
          path: "/admin/settings",
          icon: "⚙",
          permission: "settings:view",
        },
      ],
    },
  ];

  const visibleNavigation = navigation
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (item.allowed !== undefined) {
          return item.allowed;
        }

        if (item.permission) {
          return (
            isSuperAdmin ||
            hasPermission(item.permission)
          );
        }

        return false;
      }),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <aside className="admin-sidebar">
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

      <nav className="admin-sidebar-navigation">
        {visibleNavigation.map((group) => (
          <div className="admin-nav-group" key={group.title}>
            <span className="admin-nav-heading">
              {group.title}
            </span>

            {group.items.map((item) => (
              <NavLink
                to={item.path}
                end={item.path === "/admin"}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "active" : ""}`
                }
                key={item.path}
              >
                <span className="admin-nav-icon">
                  {item.icon}
                </span>

                <span>{item.name}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <div className="admin-sidebar-status">
          <span className="admin-status-dot" />
          <span>System Online</span>
        </div>

        <div className="admin-sidebar-version">
          S-DEVWORKS ADMIN · V1.0
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
