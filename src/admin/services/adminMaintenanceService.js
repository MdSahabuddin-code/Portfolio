
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

async function maintenanceRequest(options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/maintenance`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    const error = new Error(
      "Unable to connect to the server. Please check your connection."
    );
    error.code = "NETWORK_ERROR";
    throw error;
  }

  const result = await response.json().catch(() => ({}));

  if (response.status === 401) {
    const error = new Error(
      result.message || "Your session has expired. Please log in again."
    );
    error.status = 401;
    throw error;
  }

  if (response.status === 403) {
    const error = new Error(
      result.message || "You do not have permission to access Maintenance Mode."
    );
    error.status = 403;
    throw error;
  }

  if (!response.ok || !result.success) {
    const error = new Error(
      result.message || "Unable to process Maintenance Mode settings."
    );
    error.status = response.status;
    throw error;
  }

  return result;
}

// Get maintenance settings
export async function getMaintenanceSettings() {
  return maintenanceRequest({
    method: "GET",
  });
}

// Update maintenance settings
export async function updateMaintenanceSettings(settings) {
  return maintenanceRequest({
    method: "PUT",
    body: JSON.stringify(settings),
  });
}
