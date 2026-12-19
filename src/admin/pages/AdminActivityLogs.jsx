
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAdminNotification } from "../context/AdminNotificationContext";

import "../styles/admin-activity-logs.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

const EMPTY_FILTERS = {
  startDate: "",
  endDate: "",
  module: "",
  action: "",
  admin: "",
  search: "",
};

// ========================================
// ACTIVITY MODULE OPTIONS
// ========================================

const MODULE_OPTIONS = [
  ["auth", "Authentication"],
  ["projects", "Projects"],
  ["client_stories", "Client Chronicles"],
  ["categories", "Categories"],
  ["team_members", "Team Members"],
  ["media", "Media Library"],
  ["admin_users", "Admin Users"],
  ["seo", "SEO Management"],
  ["maintenance_mode", "Maintenance Mode"],
  ["activity_logs", "Activity Logs"],
];

// ========================================
// ACTIVITY ACTION OPTIONS
// ========================================

const ACTION_OPTIONS = [
  ["login", "Login"],
  ["logout", "Logout"],
  ["failed_login", "Failed Login"],
  ["create", "Create"],
  ["update", "Update"],
  ["delete", "Delete"],
  ["publish", "Publish"],
  ["unpublish", "Unpublish"],
  ["activate", "Activate"],
  ["deactivate", "Deactivate"],
  ["upload", "Upload"],
  ["download", "Download"],
];

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date) {
  if (!date) return "—";

  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatLabel(value) {
  if (!value) return "—";

  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function AdminActivityLogs() {
  const navigate = useNavigate();
  const { showNotification } = useAdminNotification();

  const [logs, setLogs] = useState([]);
  const [admins, setAdmins] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [draftFilters, setDraftFilters] = useState({
    ...EMPTY_FILTERS,
  });

  const [appliedFilters, setAppliedFilters] = useState({
    ...EMPTY_FILTERS,
  });

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // ========================================
  // UNAUTHORIZED HANDLER
  // ========================================

  const handleUnauthorized = useCallback(
    (response) => {
      if (response.status === 401) {
        navigate("/admin/login", { replace: true });
        return true;
      }

      return false;
    },
    [navigate]
  );

  // ========================================
  // BUILD QUERY PARAMETERS
  // ========================================

  const buildQueryParams = useCallback((filters, page) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        String(value).trim()
      ) {
        params.set(key, String(value).trim());
      }
    });

    if (page) {
      params.set("page", String(page));
      params.set("limit", "20");
    }

    return params.toString();
  }, []);

  // ========================================
  // LOAD ADMINISTRATORS
  // ========================================

  const loadAdmins = useCallback(async () => {
    try {
      setLoadingAdmins(true);

      const response = await fetch(
        `${API_URL}/api/admin-users`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (handleUnauthorized(response)) return;

      const result = await response.json().catch(() => ({}));

      if (response.status === 403) {
        showNotification(
          "You don't have permission to view administrator accounts.",
          "error"
        );
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load administrators."
        );
      }

      setAdmins(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      showNotification(
        error.message || "Unable to load administrators.",
        "error"
      );
      setAdmins([]);
    } finally {
      setLoadingAdmins(false);
    }
  }, [handleUnauthorized, showNotification]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  // ========================================
  // LOAD ACTIVITY LOGS
  // ========================================

  const loadLogs = useCallback(async () => {
    try {
      setLoading(true);

      const query = buildQueryParams(
        appliedFilters,
        pagination.page
      );

      const response = await fetch(
        `${API_URL}/api/activity-logs?${query}`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (handleUnauthorized(response)) return;

      const result = await response.json().catch(() => ({}));

      if (response.status === 403) {
        showNotification(
          "You don't have permission to view Activity Logs.",
          "error"
        );
        setLogs([]);
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load activity logs."
        );
      }

      setLogs(Array.isArray(result.data) ? result.data : []);

      setPagination(
        result.pagination || {
          total: 0,
          page: 1,
          limit: 20,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        }
      );
    } catch (error) {
      showNotification(
        error.message || "Unable to connect to the server.",
        "error"
      );

      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [
    appliedFilters,
    pagination.page,
    buildQueryParams,
    handleUnauthorized,
    showNotification,
  ]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  // ========================================
  // FILTER HANDLERS
  // ========================================

  function handleFilterChange(event) {
    const { name, value } = event.target;

    setDraftFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleApplyFilters(event) {
    event.preventDefault();

    if (
      draftFilters.startDate &&
      draftFilters.endDate &&
      draftFilters.startDate > draftFilters.endDate
    ) {
      showNotification(
        "The From Date cannot be after the To Date.",
        "error"
      );
      return;
    }

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));

    setAppliedFilters({
      ...draftFilters,
      search: draftFilters.search.trim(),
    });
  }

  function handleClearFilters() {
    setDraftFilters({ ...EMPTY_FILTERS });
    setAppliedFilters({ ...EMPTY_FILTERS });

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  }

  // ========================================
  // EXPORT PDF
  // ========================================

  async function handleExportPDF() {
    try {
      setExporting(true);

      const query = buildQueryParams(appliedFilters, null);

      const response = await fetch(
        `${API_URL}/api/activity-logs/export/pdf${
          query ? `?${query}` : ""
        }`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (handleUnauthorized(response)) return;

      if (response.status === 403) {
        showNotification(
          "You don't have permission to export Activity Logs.",
          "error"
        );
        return;
      }

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));

        throw new Error(
          result.message || "Unable to download the PDF."
        );
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "S-DevWorks-Activity-Logs.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      showNotification(
        "Activity Log PDF downloaded successfully.",
        "success"
      );
    } catch (error) {
      showNotification(
        error.message || "Unable to export Activity Logs.",
        "error"
      );
    } finally {
      setExporting(false);
    }
  }

  // ========================================
  // PAGINATION
  // ========================================

  function changePage(nextPage) {
    setPagination((previous) => ({
      ...previous,
      page: nextPage,
    }));
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <section className="admin-activity-logs">
      {/* PAGE HEADER */}

      <div className="admin-activity-heading">
        <div>
          <span className="admin-activity-eyebrow">
            SYSTEM / SECURITY & MONITORING
          </span>

          <h1>Activity Log</h1>

          <p>
            Monitor administrator activity and download detailed
            audit reports.
          </p>
        </div>

        <button
          type="button"
          className="admin-activity-export-btn"
          onClick={handleExportPDF}
          disabled={exporting || loading}
        >
          <span>↓</span>
          {exporting ? "Preparing PDF..." : "Download PDF"}
        </button>
      </div>

      {/* STATISTICS */}

      <div className="admin-activity-stats">
        <article className="admin-activity-stat">
          <span>TOTAL RECORDS</span>
          <strong>
            {pagination.total.toLocaleString("en-IN")}
          </strong>
          <small>Matching activity records</small>
        </article>

        <article className="admin-activity-stat">
          <span>CURRENT PAGE</span>
          <strong>
            {pagination.totalPages
              ? `${pagination.page} / ${pagination.totalPages}`
              : "0"}
          </strong>
          <small>20 records per page</small>
        </article>

        <article className="admin-activity-stat">
          <span>DISPLAYED RECORDS</span>
          <strong>{logs.length.toString().padStart(2, "0")}</strong>
          <small>Records on this page</small>
        </article>
      </div>

      {/* FILTERS */}

      <div className="admin-activity-filter-panel">
        <div className="admin-activity-panel-heading">
          <div>
            <span className="admin-activity-eyebrow">
              RECORD CONTROLS
            </span>
            <h2>Filter Activity</h2>
          </div>

          <span className="admin-activity-filter-note">
            Filters apply to both the table and PDF export.
          </span>
        </div>

        <form
          className="admin-activity-filter-form"
          onSubmit={handleApplyFilters}
        >
          <div className="admin-activity-filter-grid">
            <div className="admin-activity-field">
              <label htmlFor="activityStartDate">
                FROM DATE
              </label>

              <input
                id="activityStartDate"
                type="date"
                name="startDate"
                value={draftFilters.startDate}
                onChange={handleFilterChange}
                max={draftFilters.endDate || undefined}
              />
            </div>

            <div className="admin-activity-field">
              <label htmlFor="activityEndDate">
                TO DATE
              </label>

              <input
                id="activityEndDate"
                type="date"
                name="endDate"
                value={draftFilters.endDate}
                onChange={handleFilterChange}
                min={draftFilters.startDate || undefined}
              />
            </div>

            <div className="admin-activity-field">
              <label htmlFor="activityModule">MODULE</label>

              <select
                id="activityModule"
                name="module"
                value={draftFilters.module}
                onChange={handleFilterChange}
              >
                <option value="">All Modules</option>

                {MODULE_OPTIONS.map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-activity-field">
              <label htmlFor="activityAction">ACTION</label>

              <select
                id="activityAction"
                name="action"
                value={draftFilters.action}
                onChange={handleFilterChange}
              >
                <option value="">All Actions</option>

                {ACTION_OPTIONS.map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* ADMINISTRATOR DROPDOWN */}

            <div className="admin-activity-field">
              <label htmlFor="activityAdmin">
                ADMINISTRATOR
              </label>

              <select
                id="activityAdmin"
                name="admin"
                value={draftFilters.admin}
                onChange={handleFilterChange}
                disabled={loadingAdmins}
              >
                <option value="">
                  {loadingAdmins
                    ? "Loading Administrators..."
                    : "All Administrators"}
                </option>

                {admins.map((admin) => (
                  <option value={admin.id} key={admin.id}>
                    {admin.name} ({admin.email})
                    {!admin.isActive ? " — Inactive" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-activity-field">
              <label htmlFor="activitySearch">SEARCH</label>

              <input
                id="activitySearch"
                type="search"
                name="search"
                value={draftFilters.search}
                onChange={handleFilterChange}
                placeholder="Name, email or description..."
              />
            </div>
          </div>

          <div className="admin-activity-filter-actions">
            <button
              type="button"
              className="admin-activity-clear-btn"
              onClick={handleClearFilters}
              disabled={loading}
            >
              Clear Filters
            </button>

            <button
              type="submit"
              className="admin-activity-apply-btn"
              disabled={loading}
            >
              Apply Filters
            </button>
          </div>
        </form>
      </div>

      {/* ACTIVITY TABLE */}

      <div className="admin-activity-workspace">
        <div className="admin-activity-table-heading">
          <div>
            <span className="admin-activity-eyebrow">
              AUDIT HISTORY
            </span>
            <h2>All Activities</h2>
          </div>

          <span className="admin-activity-result-count">
            {pagination.total.toLocaleString("en-IN")} RECORDS
          </span>
        </div>

        {loading ? (
          <div className="admin-activity-state">
            <div className="admin-activity-loader" />
            <p>Loading activity records...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="admin-activity-state">
            <span className="admin-activity-empty-icon">◷</span>
            <h3>No activity records found</h3>
            <p>
              Try changing your filters or clearing them to see
              more records.
            </p>
          </div>
        ) : (
          <>
            <div className="admin-activity-table-wrapper">
              <table className="admin-activity-table">
                <thead>
                  <tr>
                    <th>DATE & TIME</th>
                    <th>ADMINISTRATOR</th>
                    <th>MODULE</th>
                    <th>ACTION</th>
                    <th>DESCRIPTION</th>
                    <th>TARGET</th>
                  </tr>
                </thead>

                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td className="admin-activity-date">
                        <strong>
                          {formatDate(log.createdAt)}
                        </strong>
                        <small>
                          {formatTime(log.createdAt)}
                        </small>
                      </td>

                      <td>
                        <div className="admin-activity-admin">
                          <strong>
                            {log.adminName ||
                              "Unknown Administrator"}
                          </strong>
                          <small>{log.adminEmail || "—"}</small>
                        </div>
                      </td>

                      <td>
                        <span className="admin-activity-module">
                          {formatLabel(log.module)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-activity-action action-${log.action}`}
                        >
                          {formatLabel(log.action)}
                        </span>
                      </td>

                      <td className="admin-activity-description">
                        {log.description || "—"}
                      </td>

                      <td className="admin-activity-target">
                        {log.targetName || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}

            <div className="admin-activity-pagination">
              <span>
                Showing{" "}
                <strong>
                  {(pagination.page - 1) * pagination.limit + 1}
                </strong>
                {" – "}
                <strong>
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  )}
                </strong>
                {" of "}
                <strong>{pagination.total}</strong> records
              </span>

              <div className="admin-activity-page-controls">
                <button
                  type="button"
                  onClick={() => changePage(pagination.page - 1)}
                  disabled={
                    !pagination.hasPreviousPage || loading
                  }
                >
                  ← Previous
                </button>

                <span>
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => changePage(pagination.page + 1)}
                  disabled={
                    !pagination.hasNextPage || loading
                  }
                >
                  Next →
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default AdminActivityLogs;
