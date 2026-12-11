
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAdminAuth } from "../context/AdminAuthContext";
import { getContactMessages } from "../services/adminContactService";
import "../styles/admin-dashboard.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

const CONTACT_PAGE_LIMIT = 20;

function extractList(result) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.items)) return result.data.items;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.projects)) return result.projects;
  if (Array.isArray(result?.categories)) return result.categories;
  if (Array.isArray(result?.teamMembers)) return result.teamMembers;

  return [];
}

function getDate(item) {
  return (
    item?.createdAt ||
    item?.created_at ||
    item?.submittedAt ||
    item?.updatedAt ||
    item?.updated_at ||
    null
  );
}

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

async function request(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const result = await response.json().catch(() => ({}));

  if (response.status === 401) {
    const error = new Error(
      result?.message || "Your session has expired."
    );
    error.status = 401;
    throw error;
  }

  if (response.status === 403) {
    const error = new Error(
      result?.message || "You do not have permission to access this section."
    );
    error.status = 403;
    throw error;
  }

  if (!response.ok || result?.success === false) {
    const error = new Error(
      result?.message || `Unable to load ${endpoint}.`
    );
    error.status = response.status;
    throw error;
  }

  return result;
}

async function loadAllEnquiries() {
  const firstPage = await getContactMessages({
    page: 1,
    limit: CONTACT_PAGE_LIMIT,
  });

  const total = Number(firstPage?.total) || 0;
  const totalPages = Math.max(
    Number(firstPage?.totalPages) || 1,
    1
  );

  const firstPageData = Array.isArray(firstPage?.data)
    ? firstPage.data
    : [];

  if (totalPages === 1) {
    return {
      data: firstPageData,
      total,
    };
  }

  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      getContactMessages({
        page: index + 2,
        limit: CONTACT_PAGE_LIMIT,
      })
    )
  );

  return {
    data: [
      ...firstPageData,
      ...remainingPages.flatMap((page) =>
        Array.isArray(page?.data) ? page.data : []
      ),
    ],
    total,
  };
}

function AdminDashboard() {
  const navigate = useNavigate();
  const { hasPermission, isSuperAdmin } = useAdminAuth();

  // ========================================
  // PERMISSIONS
  // ========================================

  const canViewProjects =
    isSuperAdmin || hasPermission("projects:view");

  const canViewCategories =
    isSuperAdmin || hasPermission("categories:view");

  const canViewTeam =
    isSuperAdmin || hasPermission("team_members:view");

  const canViewContacts =
    isSuperAdmin || hasPermission("contacts:view");

  const canViewSettings =
    isSuperAdmin || hasPermission("settings:view");

  const canViewSystem =
    isSuperAdmin || hasPermission("system:view");

  // ========================================
  // STATE
  // ========================================

  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);

  const [totalEnquiries, setTotalEnquiries] = useState(0);
  const [systemInfo, setSystemInfo] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  // ========================================
  // LOAD DASHBOARD
  // ========================================

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        projectsResult,
        categoriesResult,
        teamResult,
        enquiriesResult,
        systemResult,
      ] = await Promise.allSettled([
        canViewProjects
          ? request("/api/projects/admin/all")
          : Promise.resolve(null),

        canViewCategories
          ? request("/api/categories/admin/all")
          : Promise.resolve(null),

        canViewTeam
          ? request("/api/team-members/admin/all")
          : Promise.resolve(null),

        canViewContacts
          ? loadAllEnquiries()
          : Promise.resolve(null),

        canViewSystem
          ? request("/api/system/info")
          : Promise.resolve(null),
      ]);

      const results = [
        projectsResult,
        categoriesResult,
        teamResult,
        enquiriesResult,
        systemResult,
      ];

      // Only a 401 means the session has expired.
      const authFailure = results.find(
        (item) =>
          item.status === "rejected" &&
          item.reason?.status === 401
      );

      if (authFailure) {
        navigate("/admin/login", { replace: true });
        return;
      }

      // PROJECTS
      if (canViewProjects) {
        setProjects(
          projectsResult.status === "fulfilled"
            ? extractList(projectsResult.value)
            : []
        );
      } else {
        setProjects([]);
      }

      // CATEGORIES
      if (canViewCategories) {
        setCategories(
          categoriesResult.status === "fulfilled"
            ? extractList(categoriesResult.value)
            : []
        );
      } else {
        setCategories([]);
      }

      // TEAM MEMBERS
      if (canViewTeam) {
        setTeamMembers(
          teamResult.status === "fulfilled"
            ? extractList(teamResult.value)
            : []
        );
      } else {
        setTeamMembers([]);
      }

      // CONTACT ENQUIRIES
      if (canViewContacts && enquiriesResult.status === "fulfilled") {
        const result = enquiriesResult.value;

        setEnquiries(
          Array.isArray(result?.data) ? result.data : []
        );

        setTotalEnquiries(Number(result?.total) || 0);
      } else {
        setEnquiries([]);
        setTotalEnquiries(0);
      }

      // SYSTEM INFORMATION
      if (canViewSystem && systemResult.status === "fulfilled") {
        setSystemInfo(systemResult.value);
      } else {
        setSystemInfo(null);
      }

      // FAILED SECTIONS
      const sectionNames = [
        "Projects",
        "Categories",
        "Team Members",
        "Email Enquiries",
        "System Information",
      ];

      const failedSections = results
        .map((item, index) => ({
          result: item,
          name: sectionNames[index],
        }))
        .filter(
          (item) => item.result.status === "rejected"
        )
        .map((item) => item.name);

      if (failedSections.length > 0) {
        setError(
          `Some dashboard information could not be loaded: ${failedSections.join(
            ", "
          )}.`
        );
      }

      setLastUpdated(new Date());
    } catch (err) {
      if (err.status === 401) {
        navigate("/admin/login", { replace: true });
        return;
      }

      setError(
        err.message || "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  }, [
    navigate,
    canViewProjects,
    canViewCategories,
    canViewTeam,
    canViewContacts,
    canViewSystem,
  ]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // ========================================
  // NEW EMAIL ENQUIRIES
  // ========================================

  const newEnquiries = useMemo(() => {
    return enquiries.filter(
      (item) => (item.status || "new") === "new"
    ).length;
  }, [enquiries]);

  // ========================================
  // DASHBOARD STATISTICS
  // ========================================

  const statistics = useMemo(() => {
    const activeCategories = categories.filter(
      (item) => item.isActive !== false
    );

    const activeTeamMembers = teamMembers.filter(
      (item) => item.isActive !== false
    );

    const featuredProjects = projects.filter(
      (item) => item.featured === true
    );

    const stats = [];

    if (canViewProjects) {
      stats.push(
        {
          title: "Total Projects",
          value: projects.length,
          description: "All managed projects",
          link: "/admin/projects",
          icon: "▦",
        },
        {
          title: "Featured Projects",
          value: featuredProjects.length,
          description: "Currently marked as featured",
          link: "/admin/projects",
          icon: "✧",
        }
      );
    }

    if (canViewCategories) {
      stats.push({
        title: "Categories",
        value: activeCategories.length,
        description: "Active project categories",
        link: "/admin/categories",
        icon: "◈",
      });
    }

    if (canViewTeam) {
      stats.push({
        title: "Team Members",
        value: activeTeamMembers.length,
        description: "Active team members",
        link: "/admin/team",
        icon: "♙",
      });
    }

    if (canViewContacts) {
      stats.push(
        {
          title: "Email Enquiries",
          value: totalEnquiries,
          description: "Total recorded enquiries",
          link: "/admin/emails",
          icon: "✉",
        },
        {
          title: "New Email Enquiries",
          value: newEnquiries,
          description: "Enquiries awaiting review",
          link: "/admin/emails",
          icon: "✉",
        }
      );
    }

    return stats;
  }, [
    projects,
    categories,
    teamMembers,
    totalEnquiries,
    newEnquiries,
    canViewProjects,
    canViewCategories,
    canViewTeam,
    canViewContacts,
  ]);

  // ========================================
  // RECENT PROJECTS
  // ========================================

  const recentProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => {
        const dateA = new Date(getDate(a) || 0).getTime();
        const dateB = new Date(getDate(b) || 0).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [projects]);

  // ========================================
  // RECENT ENQUIRIES
  // ========================================

  const recentEnquiries = useMemo(() => {
    return [...enquiries]
      .sort((a, b) => {
        const dateA = new Date(getDate(a) || 0).getTime();
        const dateB = new Date(getDate(b) || 0).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [enquiries]);

  // ========================================
  // QUICK ACTIONS
  // ========================================

  const quickActions = [
    ...(canViewProjects
      ? [{
          name: "Manage Projects",
          description: "Add, edit and publish projects",
          path: "/admin/projects",
          icon: "▦",
        }]
      : []),

    ...(canViewCategories
      ? [{
          name: "Manage Categories",
          description: "Organise your project categories",
          path: "/admin/categories",
          icon: "◈",
        }]
      : []),

    ...(canViewTeam
      ? [{
          name: "Manage Team",
          description: "Manage your team members",
          path: "/admin/team",
          icon: "♙",
        }]
      : []),

    ...(canViewContacts
      ? [{
          name: "View Enquiries",
          description: "Review and manage customer enquiries",
          path: "/admin/emails",
          icon: "✉",
        }]
      : []),
  ];

  // ========================================
  // RENDER
  // ========================================

  return (
    <section className="admin-dashboard">

      {/* HEADER */}

      <div className="admin-dashboard-heading">
        <div>
          <span className="admin-dashboard-eyebrow">
            OVERVIEW / WORKSPACE
          </span>

          <h1>Dashboard</h1>

          <p>
            Welcome back. Here's what's happening across S-DevWorks.
          </p>
        </div>

        <div className="admin-dashboard-controls">
          {lastUpdated && (
            <span className="admin-dashboard-updated">
              Updated{" "}
              {lastUpdated.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}

          <button
            type="button"
            className="admin-dashboard-refresh"
            onClick={loadDashboard}
            disabled={loading}
          >
            ↻ {loading ? "Refreshing..." : "Refresh Dashboard"}
          </button>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="admin-dashboard-error" role="alert">
          {error}
        </div>
      )}

      {/* STATISTICS */}

      {statistics.length > 0 && (
        <div className="admin-dashboard-stats">
          {statistics.map((stat) => (
            <Link
              to={stat.link}
              className="admin-stat-card"
              key={stat.title}
            >
              <div className="admin-stat-card-top">
                <span>{stat.title}</span>

                <span className="admin-stat-icon">
                  {stat.icon}
                </span>
              </div>

              <strong>
                {loading
                  ? "—"
                  : String(stat.value).padStart(2, "0")}
              </strong>

              <small>{stat.description}</small>
            </Link>
          ))}
        </div>
      )}

      {/* RECENT PROJECTS */}

      {canViewProjects && (
        <div className="admin-dashboard-section">
          <div className="admin-dashboard-section-heading">
            <div>
              <span className="admin-dashboard-eyebrow">
                PORTFOLIO / PROJECTS
              </span>

              <h2>Recent Projects</h2>

              <p>
                The latest projects managed through your workspace.
              </p>
            </div>

            <Link
              to="/admin/projects"
              className="admin-dashboard-view-all"
            >
              View All Projects →
            </Link>
          </div>

          {loading ? (
            <div className="admin-dashboard-empty">
              Loading projects...
            </div>
          ) : recentProjects.length === 0 ? (
            <div className="admin-dashboard-empty">
              <h3>No projects available</h3>
              <p>Your projects will appear here once added.</p>
            </div>
          ) : (
            <div className="admin-dashboard-table-wrapper">
              <table className="admin-dashboard-table">
                <thead>
                  <tr>
                    <th>PROJECT</th>
                    <th>CATEGORY</th>
                    <th>LAST UPDATED</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {recentProjects.map((project) => (
                    <tr key={project._id || project.id}>
                      <td>
                        <strong>
                          {project.title || project.name || "Untitled"}
                        </strong>
                      </td>

                      <td>
                        {typeof project.category === "object"
                          ? project.category?.name || "—"
                          : project.category || "—"}
                      </td>

                      <td>{formatDate(getDate(project))}</td>

                      <td>
                        <span
                          className={`admin-dashboard-project-status ${
                            project.published ? "published" : "draft"
                          }`}
                        >
                          {project.published ? "Published" : "Draft"}
                        </span>
                      </td>

                      <td>
                        <Link
                          to="/admin/projects"
                          className="admin-dashboard-action-link"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* QUICK ACTIONS */}

      {quickActions.length > 0 && (
        <div className="admin-dashboard-section">
          <div className="admin-dashboard-section-heading">
            <div>
              <span className="admin-dashboard-eyebrow">
                WORKSPACE / SHORTCUTS
              </span>

              <h2>Quick Actions</h2>

              <p>
                Quickly access the main areas of your admin workspace.
              </p>
            </div>
          </div>

          <div className="admin-dashboard-quick-actions">
            {quickActions.map((action) => (
              <Link to={action.path} key={action.path}>
                <span>{action.icon}</span>

                <div>
                  <strong>{action.name}</strong>
                  <small>{action.description}</small>
                </div>

                <span className="admin-dashboard-arrow">→</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* RECENT EMAIL ENQUIRIES */}

      {canViewContacts && (
        <div className="admin-dashboard-section">
          <div className="admin-dashboard-section-heading">
            <div>
              <span className="admin-dashboard-eyebrow">
                COMMUNICATION / INBOX
              </span>

              <h2>Recent Email Enquiries</h2>

              <p>
                Latest customer enquiries received by S-DevWorks.
              </p>
            </div>

            <Link
              to="/admin/emails"
              className="admin-dashboard-view-all"
            >
              Open Inbox →
            </Link>
          </div>

          {loading ? (
            <div className="admin-dashboard-empty">
              Loading enquiries...
            </div>
          ) : recentEnquiries.length === 0 ? (
            <div className="admin-dashboard-empty">
              <div className="admin-dashboard-empty-icon">
                ✉
              </div>

              <h3>No enquiries yet</h3>

              <p>
                Website and manually added enquiries will appear here.
              </p>
            </div>
          ) : (
            <div className="admin-dashboard-enquiries">
              {recentEnquiries.map((item) => (
                <div
                  className="admin-dashboard-enquiry"
                  key={item._id || item.id}
                >
                  <div className="admin-dashboard-enquiry-avatar">
                    {item.name?.charAt(0)?.toUpperCase() || "?"}
                  </div>

                  <div className="admin-dashboard-enquiry-content">
                    <strong>{item.name || "Unknown sender"}</strong>

                    <span>
                      {item.email || item.phone || "No contact details"}
                    </span>

                    <p>
                      {item.message || "No message provided."}
                    </p>
                  </div>

                  <div className="admin-dashboard-enquiry-meta">
                    <span>{formatDate(getDate(item))}</span>

                    <span
                      className={`admin-dashboard-enquiry-status ${
                        item.status || "new"
                      }`}
                    >
                      {item.status || "new"}
                    </span>
                  </div>
                </div>
              ))}

              <div className="admin-dashboard-enquiry-footer">
                <span>
                  Showing {recentEnquiries.length} of {totalEnquiries} enquiries
                  {" · "}
                  {newEnquiries} new enquiries
                </span>

                <Link to="/admin/emails">
                  Manage Enquiries →
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SYSTEM STATUS */}

      {canViewSystem && (
        <div className="admin-dashboard-system">
          <div>
            <span className="admin-dashboard-eyebrow">
              SYSTEM / INFORMATION
            </span>

            <h2>System Status</h2>

            <p>
              Check your backend and database information.
            </p>
          </div>

          <div className="admin-dashboard-system-status">
            <span
              className={`admin-dashboard-system-indicator ${
                systemInfo ? "online" : "offline"
              }`}
            />

            <strong>
              {loading
                ? "Checking..."
                : systemInfo
                  ? "System information available"
                  : "System information unavailable"}
            </strong>
          </div>

          {canViewSettings && (
            <Link to="/admin/settings">
              View System Information →
            </Link>
          )}
        </div>
      )}

      {/* FOOTER */}

      <div className="admin-dashboard-footer">
        <span>S-DEVWORKS ADMINISTRATION</span>
        <span>Standard Development Works</span>
      </div>

    </section>
  );
}

export default AdminDashboard;
