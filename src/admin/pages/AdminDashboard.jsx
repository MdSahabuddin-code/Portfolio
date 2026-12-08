import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";

import { getProjects } from "../services/adminProjectService";
import { getCategories } from "../services/adminCategoryService";
import { getContactMessages } from "../services/adminContactService";
import { founders } from "../../section/about/OwnershipLeadership";
import NeonCard from "../components/NeonCard";

import "../styles/admin-shared.css";
import "../styles/admin-dashboard.css";
import "../styles/admin-neon-cards.css";

const GENERIC_ICONS = [
  <path key="a" d="M12 2a10 10 0 100 20 10 10 0 000-20z" />,
  <path key="b" d="M6 6h12v12H6z" />,
  <path key="c" d="M12 5l7 14H5z" />,
];

const DECORATIVE_STAT_ACTIONS = GENERIC_ICONS.map((path, index) => ({
  label: `decoration-${index}`,
  icon: path,
}));

function timeAgo(dateString) {
  if (!dateString) return "";
  const diffMs = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateString).toLocaleDateString();
}

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [projects, setProjects] = useState([]);
  const [categoriesCount, setCategoriesCount] = useState(0);
  const [emailTotal, setEmailTotal] = useState(0);
  const [recentEmails, setRecentEmails] = useState([]);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [projectsResult, categoriesResult, contactResult] =
        await Promise.allSettled([
          getProjects(),
          getCategories(),
          getContactMessages({ page: 1, limit: 5 }),
        ]);

      if (projectsResult.status === "fulfilled") {
        setProjects(projectsResult.value.data || []);
      }

      if (categoriesResult.status === "fulfilled") {
        setCategoriesCount((categoriesResult.value.data || []).length);
      }

      if (contactResult.status === "fulfilled") {
        setEmailTotal(contactResult.value.total ?? (contactResult.value.data || []).length);
        setRecentEmails(contactResult.value.data || []);
      }

      const failures = [projectsResult, categoriesResult, contactResult].filter(
        (result) => result.status === "rejected"
      );
      if (failures.length) {
        setError(
          "Some dashboard data could not be loaded. Showing what is currently available."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const totalProjects = projects.length;
  const featuredProjects = projects.filter((project) => project.featured).length;
  const teamMembersCount = founders.length;

  const statistics = [
    {
      label: "Total Projects",
      value: totalProjects,
      detail: "Projects in portfolio",
      theme: "mint",
      path: "/admin/projects",
      icon: <path d="M4 4h16v6H4zM4 12h7v8H4zM13 12h7v8h-7z" />,
    },
    {
      label: "Categories",
      value: categoriesCount,
      detail: "Active categories",
      theme: "violet",
      path: "/admin/categories",
      icon: <path d="M3 5a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z" />,
    },
    {
      label: "Team Members",
      value: teamMembersCount,
      detail: "People in our studio",
      theme: "solar",
      path: "/admin/team",
      icon: <path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 20a8 8 0 0116 0z" />,
    },
    {
      label: "Featured Projects",
      value: featuredProjects,
      detail: "Currently highlighted",
      theme: "ocean",
      path: "/admin/projects",
      icon: <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.9-6.3 3.9 1.7-7L2 9.2l7.1-.6z" />,
    },
    {
      label: "Email Enquiries",
      value: emailTotal,
      detail: "New website enquiries",
      theme: "prism",
      path: "/admin/emails",
      icon: <path d="M3 5h18v14H3zM3 5l9 7 9-7" />,
    },
  ];

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const quickActions = [
    {
      title: "Add New Project",
      description: "Add a project to your portfolio",
      icon: "+",
      path: "/admin/projects",
    },
    {
      title: "Manage Categories",
      description: "Organize your project categories",
      icon: "◈",
      path: "/admin/categories",
    },
    {
      title: "Manage Team",
      description: "Update your studio members",
      icon: "♙",
      path: "/admin/team",
    },
    {
      title: "View Email Enquiries",
      description: "Check messages from website visitors",
      icon: "✉",
      path: "/admin/emails",
    },
  ];

  return (
    <div className="admin-dashboard">

      {/* WELCOME SECTION */}
      <section className="admin-welcome">
        <div>
          <span className="admin-section-eyebrow">
            WORKSPACE OVERVIEW
          </span>

          <h2>
            Welcome back, <span>Administrator.</span>
          </h2>

          <p>
            Here's what's happening across your creative workspace.
            Manage your projects, team, and digital presence from here.
          </p>
        </div>

        <div className="admin-welcome-decoration">
          <span>S</span>
        </div>
      </section>

      {error && <div className="admin-shared-banner">{error}</div>}

      {/* STATISTICS — 3D NEON CARDS (live data) */}
      <section className="admin-neon-stats">
        {statistics.map((item) => (
          <NeonCard
            key={item.label}
            theme={item.theme}
            icon={item.icon}
            value={loading ? "—" : String(item.value).padStart(2, "0")}
            title={item.label}
            text={item.detail}
            actions={DECORATIVE_STAT_ACTIONS}
            linkTo={item.path}
            linkLabel="View"
          />
        ))}
      </section>

      {/* MAIN DASHBOARD GRID */}
      <section className="admin-dashboard-grid">

        {/* RECENT PROJECTS */}
        <div className="admin-dashboard-panel admin-recent-projects">
          <div className="admin-panel-header">
            <div>
              <span className="admin-section-eyebrow">
                PORTFOLIO ACTIVITY
              </span>

              <h3>Recent Projects</h3>
            </div>

            <Link to="/admin/projects" className="admin-panel-link">
              View All <FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="admin-shared-loading">
              <span className="admin-spinner" />
              <span>Loading recent projects…</span>
            </div>
          ) : recentProjects.length ? (
            <div className="admin-project-table">
              <div className="admin-table-heading">
                <span>PROJECT</span>
                <span>CATEGORY</span>
                <span>YEAR</span>
                <span>STATUS</span>
              </div>

              {recentProjects.map((project) => (
                <div className="admin-project-row" key={project._id}>
                  <span className="admin-project-name">
                    {project.title}
                  </span>

                  <span className="admin-project-category">
                    {project.category?.name || "—"}
                  </span>

                  <span className="admin-project-year">
                    {project.year || new Date(project.createdAt).getFullYear()}
                  </span>

                  <span
                    className={`admin-project-status ${
                      project.published ? "published" : "concept"
                    }`}
                  >
                    {project.published ? "Published" : "Concept"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-shared-empty">
              <h4>No projects yet</h4>
              <p>Projects you add will appear here, newest first.</p>
            </div>
          )}
        </div>

        {/* QUICK ACTIONS */}
        <div className="admin-dashboard-panel admin-quick-actions">
          <div className="admin-panel-header">
            <div>
              <span className="admin-section-eyebrow">
                SHORTCUTS
              </span>

              <h3>Quick Actions</h3>
            </div>
          </div>

          <div className="admin-actions-list">
            {quickActions.map((action) => (
              <Link
                to={action.path}
                className="admin-action-item"
                key={action.title}
              >
                <span className="admin-action-icon">
                  {action.icon}
                </span>

                <span className="admin-action-content">
                  <strong>{action.title}</strong>
                  <small>{action.description}</small>
                </span>

                <span className="admin-action-arrow">
                  <FiArrowUpRight aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>

      </section>

      {/* RECENT EMAIL ENQUIRIES */}
      <section className="admin-dashboard-panel admin-email-panel">
        <div className="admin-panel-header">
          <div>
            <span className="admin-section-eyebrow">
              WEBSITE COMMUNICATION
            </span>

            <h3>Recent Email Enquiries</h3>
          </div>

          <Link to="/admin/emails" className="admin-panel-link">
            View All <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="admin-shared-loading">
            <span className="admin-spinner" />
            <span>Loading recent enquiries…</span>
          </div>
        ) : recentEmails.length ? (
          <div className="admin-email-list">
            {recentEmails.map((entry) => (
              <div className="admin-email-row" key={entry._id}>
                <div className="admin-email-from">
                  <strong>{entry.name}</strong>
                  <span>{entry.email}</span>
                </div>

                <div className="admin-email-message">{entry.message}</div>

                <div className="admin-email-time">
                  {timeAgo(entry.submittedAt || entry.createdAt)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="admin-email-empty">
            <div className="admin-email-empty-icon">
              ✉
            </div>

            <h4>No enquiries to display yet</h4>

            <p>
              Messages submitted through your website's contact form
              will appear here.
            </p>
          </div>
        )}
      </section>

      {/* BOTTOM NOTE */}
      <section className="admin-dashboard-footer">
        <div>
          <span className="admin-footer-dot" />
          <span>YOUR CREATIVE WORKSPACE</span>
        </div>

        <span>S-DEVWORKS · ADMINISTRATION</span>
      </section>

    </div>
  );
}

export default AdminDashboard;
