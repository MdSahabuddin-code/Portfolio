// Shared fetch helper for every endpoint hosted by the dedicated
// Admin-backend service (projects, categories, media, team, settings...).

export const ADMIN_API_BASE_URL = (
  import.meta.env.VITE_ADMIN_API_URL || "http://localhost:5002"
).replace(/\/$/, "");

async function parseResponse(response) {
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      result.message || "Something went wrong. Please try again."
    );
    error.status = response.status;
    error.errors = result.errors;
    throw error;
  }

  return result;
}

/** JSON request helper (GET/PATCH/DELETE or POST without a file). */
export async function adminRequest(path, options = {}) {
  let response;

  try {
    response = await fetch(`${ADMIN_API_BASE_URL}${path}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    const networkError = new Error(
      "Unable to reach the Admin service. Please check your connection and try again."
    );
    networkError.code = "NETWORK_ERROR";
    throw networkError;
  }

  return parseResponse(response);
}

/**
 * multipart/form-data request helper, used whenever a file (e.g. a project
 * image) is part of the payload. The browser sets the correct multipart
 * boundary automatically, so no Content-Type header is set here.
 */
export async function adminFormRequest(path, { method = "POST", formData }) {
  let response;

  try {
    response = await fetch(`${ADMIN_API_BASE_URL}${path}`, {
      method,
      credentials: "include",
      body: formData,
    });
  } catch {
    const networkError = new Error(
      "Unable to reach the Admin service. Please check your connection and try again."
    );
    networkError.code = "NETWORK_ERROR";
    throw networkError;
  }

  return parseResponse(response);
}

/** Resolves a stored relative path (e.g. "/uploads/media/x.png") to a full URL. */
export function resolveMediaUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${ADMIN_API_BASE_URL}${path}`;
}
