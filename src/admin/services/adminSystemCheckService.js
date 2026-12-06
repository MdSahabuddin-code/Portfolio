
/* ========================================
   S-DEVWORKS
   ADMIN SYSTEM CHECK SERVICE
======================================== */

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/+$/, "");

export const FRONTEND_URL =
  import.meta.env.VITE_FRONTEND_URL ||
  (typeof window !== "undefined" ? window.location.origin : "");

export const ADMIN_API_URL = `${API_BASE_URL}/api/auth/me`;
export const PROJECTS_API_URL = `${API_BASE_URL}/api/projects/admin/all`;
export const CONTACT_API_URL = `${API_BASE_URL}/api/contact`;

export const SYSTEM_HEALTH_URL = `${API_BASE_URL}/api/system/health`;
export const BACKEND_HEALTH_URL = `${API_BASE_URL}/health`;

// ========================================
// SHARED REQUEST HANDLER
// ========================================

const probeEndpoint = async (url, label, options = {}) => {
  const startTime = Date.now();

  try {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 10000);

    let response;

    try {
      response = await fetch(url, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        signal: controller.signal,
        ...options,
      });
    } finally {
      clearTimeout(timeout);
    }

    const responseTime = Date.now() - startTime;

    let data = null;

    try {
      data = await response.json();
    } catch {
      // Some endpoints may return non-JSON responses.
    }

    if (response.ok) {
      return {
        service: label,
        status: "up",
        message: data?.message || "Service is responding normally.",
        responseTime,
        httpStatus: response.status,
        checkedAt: new Date().toISOString(),
        details: data?.data || null,
      };
    }

    if (response.status === 401 || response.status === 403) {
      return {
        service: label,
        status: "degraded",
        message: "Service is reachable, but authentication was rejected.",
        responseTime,
        httpStatus: response.status,
        checkedAt: new Date().toISOString(),
      };
    }

    return {
      service: label,
      status: "down",
      message:
        data?.message || `Request failed with status ${response.status}.`,
      responseTime,
      httpStatus: response.status,
      checkedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      service: label,
      status: "down",
      message:
        error.name === "AbortError"
          ? "Request timed out."
          : "Unable to connect to the service.",
      responseTime: Date.now() - startTime,
      checkedAt: new Date().toISOString(),
      error: error.message,
    };
  }
};

// ========================================
// BACKEND HEALTH
// ========================================

export const probeServiceHealth = () =>
  probeEndpoint(
    BACKEND_HEALTH_URL,
    "Backend API"
  );

// ========================================
// FRONTEND AVAILABILITY
// ========================================

export const probeFrontendHealth = async () => {
  if (typeof window === "undefined") {
    return {
      service: "Frontend",
      status: "down",
      message: "Browser environment unavailable.",
      checkedAt: new Date().toISOString(),
    };
  }

  return {
    service: "Frontend",
    status: "up",
    message: "Frontend is loaded and running in the browser.",
    responseTime: 0,
    checkedAt: new Date().toISOString(),
  };
};

// ========================================
// NETWORK CONNECTIVITY
// ========================================

export const probeNetworkHealth = () =>
  probeEndpoint(
    BACKEND_HEALTH_URL,
    "Network Connectivity"
  );

// ========================================
// DATABASE CONNECTION
// ========================================

export const probeDatabaseConnections = () =>
  probeEndpoint(
    SYSTEM_HEALTH_URL,
    "MongoDB Database"
  );

// ========================================
// API MODULE CONNECTIONS
// ========================================

export const probeServiceConnections = async () => {
  const checks = [
    {
      name: "Authentication",
      url: ADMIN_API_URL,
    },
    {
      name: "Projects",
      url: PROJECTS_API_URL,
    },
    {
      name: "Categories",
      url: `${API_BASE_URL}/api/categories/admin/all`,
    },
    {
      name: "Team Members",
      url: `${API_BASE_URL}/api/team-members/admin/all`,
    },
  ];

  return Promise.all(
    checks.map((check) =>
      probeEndpoint(check.url, check.name)
    )
  );
};

// ========================================
// MEDIA LIBRARY
// ========================================

export const probeMediaLibrary = () =>
  probeEndpoint(
    `${API_BASE_URL}/api/media/admin/all`,
    "Media Library"
  );

// ========================================
// CONTACT / ENQUIRIES
// ========================================

export const probeContactService = () =>
  probeEndpoint(
    CONTACT_API_URL,
    "Contact / Enquiries"
  );

// ========================================
// SERVICES
// ========================================

// No separate Services API exists currently.
// Do not report this as an operational API.
export const probeServicesLibrary = async () => ({
  service: "Services",
  status: "idle",
  message: "No separate Services API is configured.",
  checkedAt: new Date().toISOString(),
});
