// Industrial-standard health probes for every service the Admin workspace
// depends on. Each check hits that service's own public `/health` endpoint
// (no auth required) and reports whether the server responded AND whether
// its database connection is live — so "server up, database down" is
// surfaced instead of looking fully healthy.
//
// Local URLs are used for now; swap these env vars for the production/cloud
// URLs once the apps are deployed — nothing else in this file needs to change.

export const FRONTEND_URL = (
  import.meta.env.VITE_FRONTEND_URL || window.location.origin
).replace(/\/$/, "");

export const PROJECTS_API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

export const ADMIN_API_URL = (
  import.meta.env.VITE_ADMIN_API_URL || "http://localhost:5002"
).replace(/\/$/, "");

export const CONTACT_API_URL = (
  import.meta.env.VITE_CONTACT_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const DEFAULT_TIMEOUT_MS = 6000;

/**
 * Fetches `${baseUrl}/health` with a hard timeout, and normalizes the
 * result into one consistent shape regardless of which service answered
 * (or failed to).
 */
export async function probeServiceHealth(baseUrl, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const startedAt = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}/health`, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });

    const responseTimeMs = Math.round(performance.now() - startedAt);
    const body = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        status: body?.database && body.database.connected === false ? "degraded" : "down",
        httpStatus: response.status,
        responseTimeMs,
        database: body?.database || null,
        message:
          body?.message ||
          `Service responded with HTTP ${response.status}.`,
        raw: body,
      };
    }

    const dbConnected = body?.database ? body.database.connected !== false : true;

    return {
      status: dbConnected ? "up" : "degraded",
      httpStatus: response.status,
      responseTimeMs,
      database: body?.database || null,
      message: body?.message || "Service is up and running.",
      raw: body,
    };
  } catch (err) {
    const responseTimeMs = Math.round(performance.now() - startedAt);
    const timedOut = err?.name === "AbortError";

    return {
      status: "down",
      httpStatus: null,
      responseTimeMs,
      database: null,
      message: timedOut
        ? `No response after ${timeoutMs / 1000}s — the service may be offline or unreachable.`
        : "Could not reach the service. It may be offline, or a network/CORS issue is blocking the request.",
      raw: null,
      error: err?.message || String(err),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Aggregates the `database` block already returned by each backend's
 * `/health` endpoint into a single, dedicated "Database Connection" check —
 * so a DB outage on any one service is called out as its own card instead
 * of only being buried inside that service's row.
 */
export async function probeDatabaseConnections({ timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const startedAt = performance.now();

  const targets = [
    { label: "Admin-backend", baseUrl: ADMIN_API_URL },
    { label: "Projects-backend", baseUrl: PROJECTS_API_URL },
    { label: "ContactUs-backend", baseUrl: CONTACT_API_URL },
  ];

  const outcomes = await Promise.all(
    targets.map(async ({ label, baseUrl }) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(`${baseUrl}/health`, {
          method: "GET",
          signal: controller.signal,
          cache: "no-store",
        });
        const body = await response.json().catch(() => null);

        return {
          label,
          reachable: response.ok,
          connected: body?.database ? body.database.connected !== false : false,
          state: body?.database?.state || "unknown",
        };
      } catch {
        return { label, reachable: false, connected: false, state: "unreachable" };
      } finally {
        clearTimeout(timeoutId);
      }
    })
  );

  const responseTimeMs = Math.round(performance.now() - startedAt);
  const connectedCount = outcomes.filter((o) => o.connected).length;
  const summary = outcomes
    .map((o) => `${o.label}: ${o.connected ? o.state : o.reachable ? o.state : "unreachable"}`)
    .join(" · ");

  if (connectedCount === outcomes.length) {
    return {
      status: "up",
      httpStatus: 200,
      responseTimeMs,
      message: `All ${outcomes.length} databases connected — ${summary}`,
      raw: outcomes,
    };
  }

  if (connectedCount === 0) {
    return {
      status: "down",
      httpStatus: null,
      responseTimeMs,
      message: `No databases reachable — ${summary}`,
      raw: outcomes,
    };
  }

  return {
    status: "degraded",
    httpStatus: null,
    responseTimeMs,
    message: `${connectedCount}/${outcomes.length} databases connected — ${summary}`,
    raw: outcomes,
  };
}

/**
 * Confirms that real application API routes (not just the liveness
 * `/health` probe) are reachable and answering correctly — i.e. the full
 * request pipeline (CORS, routing, controller, service layer) is intact,
 * which is a meaningfully different signal than "the process is alive".
 */
export async function probeServiceConnections({ timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const startedAt = performance.now();

  const targets = [
    { label: "Admin-backend", url: `${ADMIN_API_URL}/api/categories` },
    { label: "Projects-backend", url: `${PROJECTS_API_URL}/api/auth/me` },
    { label: "ContactUs-backend", url: `${CONTACT_API_URL}/api/contacts` },
  ];

  const outcomes = await Promise.all(
    targets.map(async ({ label, url }) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(url, {
          method: "GET",
          credentials: "include",
          signal: controller.signal,
          cache: "no-store",
        });

        // Any structured HTTP response (even 401/403 for an auth-gated
        // route) proves the API route itself is wired up and answering —
        // only a network failure or 5xx means the service connection is bad.
        const ok = response.status < 500;
        return { label, ok, httpStatus: response.status };
      } catch {
        return { label, ok: false, httpStatus: null };
      } finally {
        clearTimeout(timeoutId);
      }
    })
  );

  const responseTimeMs = Math.round(performance.now() - startedAt);
  const okCount = outcomes.filter((o) => o.ok).length;
  const summary = outcomes
    .map((o) => `${o.label}: ${o.ok ? `HTTP ${o.httpStatus}` : "unreachable"}`)
    .join(" · ");

  if (okCount === outcomes.length) {
    return {
      status: "up",
      httpStatus: 200,
      responseTimeMs,
      message: `All ${outcomes.length} API routes answering — ${summary}`,
      raw: outcomes,
    };
  }

  if (okCount === 0) {
    return {
      status: "down",
      httpStatus: null,
      responseTimeMs,
      message: `No API routes reachable — ${summary}`,
      raw: outcomes,
    };
  }

  return {
    status: "degraded",
    httpStatus: null,
    responseTimeMs,
    message: `${okCount}/${outcomes.length} API routes answering — ${summary}`,
    raw: outcomes,
  };
}

/**
 * Confirms the Media Library subsystem itself (file storage + listing API
 * on the Admin-backend) is operational, distinct from the backend's own
 * generic liveness check.
 */
export async function probeMediaLibrary({ timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const startedAt = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${ADMIN_API_URL}/api/media`, {
      method: "GET",
      credentials: "include",
      signal: controller.signal,
      cache: "no-store",
    });

    const responseTimeMs = Math.round(performance.now() - startedAt);
    const body = await response.json().catch(() => null);

    if (response.status === 401 || response.status === 403) {
      return {
        status: "degraded",
        httpStatus: response.status,
        responseTimeMs,
        message: "Media Library route is reachable but requires an active admin session.",
        raw: body,
      };
    }

    if (!response.ok) {
      return {
        status: "down",
        httpStatus: response.status,
        responseTimeMs,
        message: body?.message || `Media Library responded with HTTP ${response.status}.`,
        raw: body,
      };
    }

    const count = Array.isArray(body?.data)
      ? body.data.length
      : Array.isArray(body)
      ? body.length
      : null;

    return {
      status: "up",
      httpStatus: response.status,
      responseTimeMs,
      message:
        count !== null
          ? `Media Library is operational — ${count} file${count === 1 ? "" : "s"} indexed.`
          : "Media Library is operational.",
      raw: body,
    };
  } catch (err) {
    const responseTimeMs = Math.round(performance.now() - startedAt);
    const timedOut = err?.name === "AbortError";

    return {
      status: "down",
      httpStatus: null,
      responseTimeMs,
      message: timedOut
        ? `No response after ${timeoutMs / 1000}s — Media Library may be offline or unreachable.`
        : "Could not reach the Media Library. It may be offline, or a network/CORS issue is blocking the request.",
      raw: null,
      error: err?.message || String(err),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Confirms the Services subsystem itself (the Services admin CRUD + the
 * public Service pages data source on the Admin-backend) is operational,
 * distinct from the backend's own generic liveness check.
 */
export async function probeServicesLibrary({ timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const startedAt = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${ADMIN_API_URL}/api/services`, {
      method: "GET",
      credentials: "include",
      signal: controller.signal,
      cache: "no-store",
    });

    const responseTimeMs = Math.round(performance.now() - startedAt);
    const body = await response.json().catch(() => null);

    if (response.status === 401 || response.status === 403) {
      return {
        status: "degraded",
        httpStatus: response.status,
        responseTimeMs,
        message: "Services route is reachable but requires an active admin session.",
        raw: body,
      };
    }

    if (!response.ok) {
      return {
        status: "down",
        httpStatus: response.status,
        responseTimeMs,
        message: body?.message || `Services responded with HTTP ${response.status}.`,
        raw: body,
      };
    }

    const count = Array.isArray(body?.data)
      ? body.data.length
      : Array.isArray(body)
      ? body.length
      : null;

    return {
      status: "up",
      httpStatus: response.status,
      responseTimeMs,
      message:
        count !== null
          ? `Services is operational — ${count} service${count === 1 ? "" : "s"} published.`
          : "Services is operational.",
      raw: body,
    };
  } catch (err) {
    const responseTimeMs = Math.round(performance.now() - startedAt);
    const timedOut = err?.name === "AbortError";

    return {
      status: "down",
      httpStatus: null,
      responseTimeMs,
      message: timedOut
        ? `No response after ${timeoutMs / 1000}s — Services may be offline or unreachable.`
        : "Could not reach Services. It may be offline, or a network/CORS issue is blocking the request.",
      raw: null,
      error: err?.message || String(err),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/** Trivial, always-passing self check — if this code is executing, the frontend bundle loaded. */
export function probeFrontendHealth() {
  return {
    status: "up",
    httpStatus: 200,
    responseTimeMs: 0,
    message: "The Admin frontend is loaded and rendering in your browser.",
  };
}

/**
 * Best-effort local network reachability check: confirms the browser
 * believes it's online, reports connection type when available, and
 * measures round-trip latency to the current origin.
 */
export async function probeNetworkHealth({ timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return {
      status: "down",
      httpStatus: null,
      responseTimeMs: 0,
      message: "Browser reports no network connection (offline).",
    };
  }

  const startedAt = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    await fetch(`${window.location.origin}/?_health=${Date.now()}`, {
      method: "HEAD",
      signal: controller.signal,
      cache: "no-store",
    });

    const responseTimeMs = Math.round(performance.now() - startedAt);
    const connection =
      navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    return {
      status: "up",
      httpStatus: 200,
      responseTimeMs,
      message: connection?.effectiveType
        ? `Network reachable (${connection.effectiveType.toUpperCase()} estimated).`
        : "Network reachable.",
    };
  } catch (err) {
    const responseTimeMs = Math.round(performance.now() - startedAt);
    const timedOut = err?.name === "AbortError";

    return {
      status: "degraded",
      httpStatus: null,
      responseTimeMs,
      message: timedOut
        ? "Network request timed out — connection may be slow or unstable."
        : "Network request failed, but the browser still reports being online.",
      error: err?.message || String(err),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
