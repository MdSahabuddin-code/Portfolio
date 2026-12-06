
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  probeServiceHealth,
  probeFrontendHealth,
  probeDatabaseConnections,
  probeServiceConnections,
  probeMediaLibrary,
  probeContactService,
} from "../services/adminSystemCheckService";

import "../styles/admin-system-health.css";

// ========================================
// SYSTEM HEALTH CONFIGURATION
// ========================================

const INITIAL_CHECKS = [
  {
    id: "frontend",
    name: "Frontend",
    description: "Public website and admin interface",
    category: "APPLICATION",
    icon: "◫",
  },
  {
    id: "backend",
    name: "Backend API",
    description: "Main Express server availability",
    category: "INFRASTRUCTURE",
    icon: "⌘",
  },
  {
    id: "database",
    name: "MongoDB Database",
    description: "Database connectivity and ping",
    category: "DATABASE",
    icon: "◈",
  },
  {
    id: "adminApis",
    name: "Admin API Services",
    description: "Authentication, Projects, Categories and Team",
    category: "API SERVICES",
    icon: "▤",
  },
  {
    id: "media",
    name: "Media Library",
    description: "Media management API availability",
    category: "STORAGE",
    icon: "▧",
  },
  {
    id: "contact",
    name: "Contact & Enquiries",
    description: "Contact message management API",
    category: "COMMUNICATION",
    icon: "✉",
  },
];

const STATUS_META = {
  up: {
    label: "Operational",
    color: "success",
  },
  degraded: {
    label: "Degraded",
    color: "warning",
  },
  down: {
    label: "Unavailable",
    color: "danger",
  },
  checking: {
    label: "Checking",
    color: "checking",
  },
  idle: {
    label: "Not configured",
    color: "neutral",
  },
};

// ========================================
// HELPERS
// ========================================

const formatDate = (value) => {
  if (!value) return "Not checked yet";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return date.toLocaleString();
};

const formatResponseTime = (value) => {
  if (value === undefined || value === null) {
    return "—";
  }

  return `${value} ms`;
};

// ========================================
// COMPONENT
// ========================================

function AdminSystemHealth() {
  const [results, setResults] = useState({});
  const [checking, setChecking] = useState({});
  const [runningAll, setRunningAll] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);
  const [lastFullCheck, setLastFullCheck] = useState(null);

  // ========================================
  // CHECK RESULT HANDLER
  // ========================================

  const executeCheck = useCallback(async (id) => {
    setChecking((previous) => ({
      ...previous,
      [id]: true,
    }));

    setResults((previous) => ({
      ...previous,
      [id]: {
        status: "checking",
        checkedAt: new Date().toISOString(),
      },
    }));

    try {
      let result;

      switch (id) {
        case "frontend":
          result = await probeFrontendHealth();
          break;

        case "backend":
          result = await probeServiceHealth();
          break;

        case "database":
          result = await probeDatabaseConnections();
          break;

        case "adminApis": {
          const services = await probeServiceConnections();

          const operationalCount = services.filter(
            (service) => service.status === "up"
          ).length;

          const hasFailure = services.some(
            (service) => service.status === "down"
          );

          const hasDegraded = services.some(
            (service) => service.status === "degraded"
          );

          const overallStatus = hasFailure
            ? "down"
            : hasDegraded
              ? "degraded"
              : "up";

          result = {
            service: "Admin API Services",
            status: overallStatus,
            message: `${operationalCount} of ${services.length} admin endpoints operational.`,
            responseTime: Math.max(
              0,
              ...services.map((service) => service.responseTime || 0)
            ),
            checkedAt: new Date().toISOString(),
            details: services,
          };

          break;
        }

        case "media":
          result = await probeMediaLibrary();
          break;

        case "contact":
          result = await probeContactService();
          break;

        default:
          throw new Error("Unknown health check.");
      }

      setResults((previous) => ({
        ...previous,
        [id]: result,
      }));
    } catch (error) {
      setResults((previous) => ({
        ...previous,
        [id]: {
          status: "down",
          message: error.message || "Health check failed.",
          checkedAt: new Date().toISOString(),
        },
      }));
    } finally {
      setChecking((previous) => ({
        ...previous,
        [id]: false,
      }));
    }
  }, []);

  // ========================================
  // RUN ALL CHECKS
  // ========================================

  const runAllChecks = useCallback(async () => {
    if (runningAll) return;

    setRunningAll(true);

    try {
      await Promise.all(
        INITIAL_CHECKS.map((check) => executeCheck(check.id))
      );

      setLastFullCheck(new Date().toISOString());
    } finally {
      setRunningAll(false);
    }
  }, [executeCheck, runningAll]);

  // ========================================
  // AUTOMATIC INITIAL CHECK
  // ========================================

  useEffect(() => {
    runAllChecks();
  }, []);

  // ========================================
  // SUMMARY
  // ========================================

  const summary = useMemo(() => {
    const values = INITIAL_CHECKS.map(
      (check) => results[check.id]?.status || "idle"
    );

    return {
      total: INITIAL_CHECKS.length,
      operational: values.filter((status) => status === "up").length,
      degraded: values.filter((status) => status === "degraded").length,
      unavailable: values.filter((status) => status === "down").length,
      checking: values.filter((status) => status === "checking").length,
    };
  }, [results]);

  const overallStatus = summary.checking > 0
    ? "checking"
    : summary.unavailable > 0
      ? "down"
      : summary.degraded > 0
        ? "degraded"
        : summary.operational === summary.total
          ? "up"
          : "idle";

  const overallMeta = STATUS_META[overallStatus];

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="admin-system-health">

      {/* ==================================
          PAGE HEADER
      ================================== */}

      <div className="system-health-header">

        <div className="system-health-heading">
          <span className="system-health-eyebrow">
            SYSTEM MANAGEMENT
          </span>

          <h1>System Health</h1>

          <p>
            Monitor infrastructure, database connectivity
            and application services.
          </p>
        </div>

        <button
          className="system-health-refresh"
          onClick={runAllChecks}
          disabled={runningAll}
        >
          <span className={runningAll ? "refresh-spinning" : ""}>
            ↻
          </span>

          {runningAll ? "Checking..." : "Run All Checks"}
        </button>

      </div>

      {/* ==================================
          OVERALL STATUS
      ================================== */}

      <section className="system-health-overview">

        <div className="system-health-overview-main">

          <div className="system-health-overview-icon">
            <span>⌁</span>
          </div>

          <div>
            <span className="system-health-overview-label">
              OVERALL SYSTEM STATUS
            </span>

            <h2 className={`health-status-${overallMeta.color}`}>
              {overallMeta.label}
            </h2>

            <p>
              {overallStatus === "checking"
                ? "System diagnostics are currently running."
                : overallStatus === "up"
                  ? "All monitored services are operating normally."
                  : overallStatus === "degraded"
                    ? "Some services require attention."
                    : overallStatus === "down"
                      ? "One or more services are unavailable."
                      : "Waiting for the first health check."}
            </p>
          </div>

        </div>

        <div className="system-health-overview-time">
          <span>LAST FULL CHECK</span>
          <strong>{formatDate(lastFullCheck)}</strong>
        </div>

      </section>

      {/* ==================================
          SUMMARY STATISTICS
      ================================== */}

      <section className="system-health-summary">

        <div className="system-health-stat">
          <span className="system-health-stat-label">
            TOTAL SERVICES
          </span>

          <strong>{summary.total}</strong>

          <span className="system-health-stat-caption">
            Monitored components
          </span>
        </div>

        <div className="system-health-stat">
          <span className="system-health-stat-label">
            OPERATIONAL
          </span>

          <strong className="stat-success">
            {summary.operational}
          </strong>

          <span className="system-health-stat-caption">
            Working normally
          </span>
        </div>

        <div className="system-health-stat">
          <span className="system-health-stat-label">
            DEGRADED
          </span>

          <strong className="stat-warning">
            {summary.degraded}
          </strong>

          <span className="system-health-stat-caption">
            Require attention
          </span>
        </div>

        <div className="system-health-stat">
          <span className="system-health-stat-label">
            UNAVAILABLE
          </span>

          <strong className="stat-danger">
            {summary.unavailable}
          </strong>

          <span className="system-health-stat-caption">
            Failed checks
          </span>
        </div>

      </section>

      {/* ==================================
          SERVICE MONITORING
      ================================== */}

      <section className="system-health-services">

        <div className="system-health-section-heading">

          <div>
            <span className="system-health-eyebrow">
              INFRASTRUCTURE MONITORING
            </span>

            <h2>Service Diagnostics</h2>

            <p>
              Individual health status of your application components.
            </p>
          </div>

          <span className="system-health-service-count">
            {summary.operational} / {summary.total} Operational
          </span>

        </div>

        <div className="system-health-grid">

          {INITIAL_CHECKS.map((check) => {
            const result = results[check.id];
            const status = result?.status || "idle";
            const meta = STATUS_META[status] || STATUS_META.idle;
            const isChecking = checking[check.id];
            const isExpanded = expandedCard === check.id;

            return (
              <article
                className={`system-health-card status-border-${meta.color}`}
                key={check.id}
              >

                {/* CARD HEADER */}

                <div className="system-health-card-top">

                  <div className="system-health-card-icon">
                    {check.icon}
                  </div>

                  <span className="system-health-card-category">
                    {check.category}
                  </span>

                  <span className={`system-health-status status-${meta.color}`}>
                    <span className="status-indicator" />
                    {meta.label}
                  </span>

                </div>

                {/* CARD CONTENT */}

                <div className="system-health-card-content">

                  <h3>{check.name}</h3>

                  <p>{check.description}</p>

                </div>

                {/* CARD METRICS */}

                <div className="system-health-card-metrics">

                  <div>
                    <span>RESPONSE TIME</span>

                    <strong>
                      {formatResponseTime(result?.responseTime)}
                    </strong>
                  </div>

                  <div>
                    <span>LAST CHECKED</span>

                    <strong>
                      {result?.checkedAt
                        ? new Date(result.checkedAt).toLocaleTimeString()
                        : "—"}
                    </strong>
                  </div>

                </div>

                {/* CARD MESSAGE */}

                {result?.message && (
                  <div className="system-health-card-message">
                    {result.message}
                  </div>
                )}

                {/* CARD ACTIONS */}

                <div className="system-health-card-actions">

                  <button
                    className="system-health-details-button"
                    onClick={() =>
                      setExpandedCard(isExpanded ? null : check.id)
                    }
                  >
                    {isExpanded ? "Hide Details" : "View Details"}
                    <span>{isExpanded ? "−" : "+"}</span>
                  </button>

                  <button
                    className="system-health-recheck"
                    onClick={() => executeCheck(check.id)}
                    disabled={isChecking || runningAll}
                    title="Run this health check again"
                  >
                    <span className={isChecking ? "refresh-spinning" : ""}>
                      ↻
                    </span>
                    Recheck
                  </button>

                </div>

                {/* EXPANDED DIAGNOSTICS */}

                {isExpanded && (
                  <div className="system-health-diagnostics">

                    <h4>Diagnostic Information</h4>

                    <div className="diagnostic-row">
                      <span>Service</span>
                      <strong>
                        {result?.service || check.name}
                      </strong>
                    </div>

                    <div className="diagnostic-row">
                      <span>Status</span>
                      <strong>{meta.label}</strong>
                    </div>

                    <div className="diagnostic-row">
                      <span>HTTP Status</span>
                      <strong>
                        {result?.httpStatus ?? "Not available"}
                      </strong>
                    </div>

                    <div className="diagnostic-row">
                      <span>Response Time</span>
                      <strong>
                        {formatResponseTime(result?.responseTime)}
                      </strong>
                    </div>

                    <div className="diagnostic-row">
                      <span>Checked At</span>
                      <strong>
                        {formatDate(result?.checkedAt)}
                      </strong>
                    </div>

                    {result?.details && (
                      <div className="system-health-api-details">

                        <h4>Endpoint Details</h4>

                        {Array.isArray(result.details) ? (
                          result.details.map((service, index) => (
                            <div
                              className="system-health-api-item"
                              key={`${service.service}-${index}`}
                            >
                              <div>
                                <strong>{service.service}</strong>
                                <span>{service.message}</span>
                              </div>

                              <span
                                className={`system-health-status status-${
                                  STATUS_META[service.status]?.color || "neutral"
                                }`}
                              >
                                {STATUS_META[service.status]?.label ||
                                  service.status}
                              </span>
                            </div>
                          ))
                        ) : (
                          <pre>
                            {JSON.stringify(result.details, null, 2)}
                          </pre>
                        )}

                      </div>
                    )}

                    {result?.error && (
                      <div className="system-health-error-detail">
                        <span>Technical Error</span>
                        <p>{result.error}</p>
                      </div>
                    )}

                  </div>
                )}

              </article>
            );
          })}

        </div>

      </section>

      {/* ==================================
          PAGE FOOTER
      ================================== */}

      <footer className="system-health-footer">

        <div>
          <span className="system-health-footer-dot" />
          <span>S-DevWorks System Monitoring</span>
        </div>

        <span>
          Checks are performed on demand and when this page opens.
        </span>

      </footer>

    </div>
  );
}

export default AdminSystemHealth;
