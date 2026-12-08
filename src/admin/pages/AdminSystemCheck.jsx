import { useCallback, useEffect, useMemo, useState } from "react";

import NeonCard from "../components/NeonCard";
import {
  FRONTEND_URL,
  PROJECTS_API_URL,
  ADMIN_API_URL,
  CONTACT_API_URL,
  probeServiceHealth,
  probeFrontendHealth,
  probeNetworkHealth,
  probeDatabaseConnections,
  probeServiceConnections,
  probeMediaLibrary,
  probeServicesLibrary,
} from "../services/adminSystemCheckService";

import "../styles/admin-shared.css";
import "../styles/admin-system-check.css";

const STATUS_META = {
  up: { label: "ONLINE", value: "UP", theme: "mint" },
  degraded: { label: "DEGRADED", value: "WARN", theme: "solar" },
  down: { label: "OFFLINE", value: "DOWN", theme: "void" },
  checking: { label: "CHECKING…", value: "···", theme: "ocean" },
  idle: { label: "PENDING", value: "—", theme: "prism" },
};

function formatTimestamp(date) {
  if (!date) return "Never checked yet";
  return `Last checked ${date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })}`;
}

/** Short, glanceable card summary — the full message/cause always lives in
 * the Diagnostic Details panel below, reached via the card's "Details" link. */
function buildCardSummary(service, result) {
  if (result.status === "checking") return "Checking connection…";
  if (result.status === "down") return "Offline — view details below.";
  if (result.status === "degraded") return "Degraded — view details below.";
  if (result.status === "up") return service.description;
  return service.description;
}

function AdminSystemCheck() {
  const services = useMemo(
    () => [
      {
        id: "frontend",
        name: "Frontend (User + Admin)",
        description: "The React site your visitors and you are using right now.",
        target: FRONTEND_URL,
        icon: (
          <path d="M3 5h18v12H3zM8 21h8M12 17v4" />
        ),
      },
      {
        id: "admin-backend",
        name: "Admin-backend",
        description: "Powers Projects, Categories, Team, Services and Media.",
        target: ADMIN_API_URL,
        icon: (
          <path d="M4 4h16v16H4zM4 10h16M10 4v16" />
        ),
      },
      {
        id: "projects-backend",
        name: "Projects-backend (Auth)",
        description: "Handles admin authentication and public project data.",
        target: PROJECTS_API_URL,
        icon: (
          <path d="M12 2 4 6v6c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6z" />
        ),
      },
      {
        id: "contactus-backend",
        name: "ContactUs-backend",
        description: "Receives and stores Contact Us form submissions.",
        target: CONTACT_API_URL,
        icon: (
          <path d="M3 5h18v14H3zM3 5l9 7 9-7" />
        ),
      },
      {
        id: "network",
        name: "Network Connectivity",
        description: "Overall reachability between your browser and the internet/LAN.",
        target: "Local network",
        icon: (
          <path d="M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0M12 20h.01M2 9a15 15 0 0 1 20 0" />
        ),
      },
      {
        id: "database-connection",
        name: "Database Connection",
        description: "Combined MongoDB connectivity across all three backends.",
        target: "Admin · Projects · ContactUs databases",
        icon: (
          <path d="M4 5c0-1.1 3.6-2 8-2s8 .9 8 2-3.6 2-8 2-8-.9-8-2zM4 5v14c0 1.1 3.6 2 8 2s8-.9 8-2V5M4 12c0 1.1 3.6 2 8 2s8-.9 8-2" />
        ),
      },
      {
        id: "service-connection",
        name: "Service Connection",
        description: "Confirms real API routes (not just liveness) answer on every backend.",
        target: "Admin · Projects · ContactUs APIs",
        icon: (
          <path d="M8 3 4 7l4 4M16 3l4 4-4 4M4 7h16M10 17l-2 4h8l-2-4" />
        ),
      },
      {
        id: "media-library",
        name: "Media Library",
        description: "Confirms file storage and the media listing API are operational.",
        target: ADMIN_API_URL,
        icon: (
          <path d="M3 4h18v16H3zM3 16l5-5 4 4 5-6 2 2M9 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
        ),
      },
      {
        id: "services-library",
        name: "Services",
        description: "Confirms the Services CRUD and public Service pages data are operational.",
        target: ADMIN_API_URL,
        icon: (
          <path d="M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        ),
      },
    ],
    []
  );

  const [results, setResults] = useState(() =>
    Object.fromEntries(
      services.map((service) => [
        service.id,
        { status: "idle", message: "Not checked yet.", checkedAt: null },
      ])
    )
  );

  const runCheck = useCallback(async (service) => {
    setResults((prev) => ({
      ...prev,
      [service.id]: { ...prev[service.id], status: "checking" },
    }));

    let outcome;
    if (service.id === "frontend") {
      outcome = probeFrontendHealth();
    } else if (service.id === "network") {
      outcome = await probeNetworkHealth();
    } else if (service.id === "database-connection") {
      outcome = await probeDatabaseConnections();
    } else if (service.id === "service-connection") {
      outcome = await probeServiceConnections();
    } else if (service.id === "media-library") {
      outcome = await probeMediaLibrary();
    } else if (service.id === "services-library") {
      outcome = await probeServicesLibrary();
    } else {
      outcome = await probeServiceHealth(service.target);
    }

    setResults((prev) => ({
      ...prev,
      [service.id]: { ...outcome, checkedAt: new Date() },
    }));

    return outcome;
  }, []);

  const runAllChecks = useCallback(() => {
    services.forEach((service) => {
      runCheck(service);
    });
  }, [services, runCheck]);

  useEffect(() => {
    runAllChecks();
    // Run once on mount only — further checks are manual (per-card "Re-check").
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [detailsId, setDetailsId] = useState(null);

  const viewDetails = useCallback((serviceId) => {
    setDetailsId(serviceId);
  }, []);

  const closeDetails = useCallback(() => setDetailsId(null), []);

  useEffect(() => {
    if (!detailsId) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeDetails();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailsId, closeDetails]);

  const detailsService = services.find((s) => s.id === detailsId) || null;
  const detailsResult = detailsId
    ? results[detailsId] || { status: "idle" }
    : null;
  const detailsMeta = detailsResult
    ? STATUS_META[detailsResult.status] || STATUS_META.idle
    : null;

  const overallDown = Object.values(results).filter((r) => r.status === "down").length;
  const overallDegraded = Object.values(results).filter((r) => r.status === "degraded").length;
  const anyChecking = Object.values(results).some((r) => r.status === "checking");

  return (
    <div className="admin-shared admin-system-check">
      <div className="admin-shared-header">
        <div>
          <span className="admin-section-eyebrow">PLATFORM</span>
          <h2>
            System <span>Check</span>
          </h2>
          <p>
            Live health monitor for every application in the stack — Frontend,
            Admin-backend, Projects-backend (auth), ContactUs-backend, their
            databases, network, real API connectivity, the Media Library and
            Services. Click any card to re-check it instantly. Currently probing local
            URLs; point these at the production URLs once the apps are
            deployed to the cloud.
          </p>
        </div>

        <button
          type="button"
          className="admin-shared-add-btn"
          onClick={runAllChecks}
          disabled={anyChecking}
        >
          <span>↻</span> {anyChecking ? "Checking…" : "Run All Checks"}
        </button>
      </div>

      <div className="admin-system-check-summary">
        {overallDown > 0 ? (
          <div className="admin-system-check-pill is-down">
            ⚠ {overallDown} system{overallDown > 1 ? "s" : ""} down — see details below
          </div>
        ) : overallDegraded > 0 ? (
          <div className="admin-system-check-pill is-warn">
            ⚠ {overallDegraded} system{overallDegraded > 1 ? "s" : ""} degraded
          </div>
        ) : (
          <div className="admin-system-check-pill is-ok">
            ✓ All systems operational
          </div>
        )}
      </div>

      <section className="admin-neon-stats admin-system-check-grid">
        {services.map((service) => {
          const result = results[service.id] || { status: "idle" };
          const meta = STATUS_META[result.status] || STATUS_META.idle;

          return (
            <NeonCard
              key={service.id}
              theme={meta.theme}
              icon={service.icon}
              value={meta.value}
              title={service.name}
              text={buildCardSummary(service, result)}
              rightSlot={
                <div className="admin-system-check-card-actions">
                  <button
                    type="button"
                    className="admin-system-check-view-details"
                    onClick={() => viewDetails(service.id)}
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    className="admin-system-check-recheck"
                    onClick={() => runCheck(service)}
                    disabled={result.status === "checking"}
                  >
                    {result.status === "checking" ? "Checking…" : "Re-check"}
                  </button>
                </div>
              }
            />
          );
        })}
      </section>

      <div className="admin-dashboard-panel admin-system-check-details">
        <div className="admin-panel-header">
          <div>
            <span className="admin-section-eyebrow">DIAGNOSTICS</span>
            <h3>Diagnostic Details</h3>
          </div>
          <span className="admin-system-check-subhead">
            Exact status, response time and failure cause per system
          </span>
        </div>

        <div className="admin-system-check-list">
          {services.map((service) => {
            const result = results[service.id] || { status: "idle" };
            const meta = STATUS_META[result.status] || STATUS_META.idle;

            return (
              <div
                key={service.id}
                id={`system-check-row-${service.id}`}
                className={`admin-system-check-row is-${result.status}`}
              >
                <div className="admin-system-check-row-main">
                  <span className={`admin-system-check-badge is-${result.status}`}>
                    {meta.label}
                  </span>
                  <div className="admin-system-check-row-text">
                    <strong>{service.name}</strong>
                    <span>{service.target}</span>
                  </div>
                </div>

                <div className="admin-system-check-row-meta">
                  {typeof result.responseTimeMs === "number" && (
                    <span className="admin-system-check-latency">
                      {result.responseTimeMs} ms
                    </span>
                  )}
                  <span className="admin-system-check-time">
                    {formatTimestamp(result.checkedAt)}
                  </span>
                </div>

                <p className="admin-system-check-message">
                  {result.message || "Not checked yet."}
                  {result.error ? ` (${result.error})` : ""}
                </p>

                {result.database && (
                  <p
                    className={`admin-system-check-db ${
                      result.database.connected ? "is-ok" : "is-down"
                    }`}
                  >
                    Database:{" "}
                    {result.database.connected
                      ? `connected (${result.database.state})`
                      : `disconnected (${result.database.state || "unknown"})`}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {detailsService && (
        <div className="admin-modal-overlay" onClick={closeDetails}>
          <div
            className="admin-modal admin-modal-small admin-system-check-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>{detailsService.name}</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={closeDetails}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="admin-system-check-details-body">
              <span className={`admin-system-check-badge is-${detailsResult.status}`}>
                {detailsMeta.label}
              </span>

              <dl className="admin-system-check-detail-list">
                <div>
                  <dt>Target</dt>
                  <dd>{detailsService.target}</dd>
                </div>
                {typeof detailsResult.responseTimeMs === "number" && (
                  <div>
                    <dt>Response time</dt>
                    <dd>{detailsResult.responseTimeMs} ms</dd>
                  </div>
                )}
                <div>
                  <dt>Last checked</dt>
                  <dd>{formatTimestamp(detailsResult.checkedAt)}</dd>
                </div>
              </dl>

              <p className="admin-system-check-detail-message">
                {detailsResult.message || "Not checked yet."}
                {detailsResult.error ? ` (${detailsResult.error})` : ""}
              </p>

              {detailsResult.database && (
                <p
                  className={`admin-system-check-db ${
                    detailsResult.database.connected ? "is-ok" : "is-down"
                  }`}
                >
                  Database:{" "}
                  {detailsResult.database.connected
                    ? `connected (${detailsResult.database.state})`
                    : `disconnected (${detailsResult.database.state || "unknown"})`}
                </p>
              )}
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-system-check-recheck"
                onClick={() => runCheck(detailsService)}
                disabled={detailsResult.status === "checking"}
              >
                {detailsResult.status === "checking" ? "Checking…" : "Re-check"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminSystemCheck;
