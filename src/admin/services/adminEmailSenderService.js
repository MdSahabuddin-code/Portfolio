// Talks to the dedicated ContactUs-backend service, which stores the
// outgoing mail account used to send contact-form notification emails.
// Re-read fresh from the database on every submission, so changes saved
// here take effect immediately with no server restart required.

const API_BASE_URL = (
  import.meta.env.VITE_CONTACT_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    const networkError = new Error(
      "Unable to reach the Contact Us service. Please check your connection and try again."
    );
    networkError.code = "NETWORK_ERROR";
    throw networkError;
  }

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

export function getSenderSettings() {
  return request(`/api/email-settings/sender`, { method: "GET" });
}

export function saveSenderSettings(payload) {
  return request(`/api/email-settings/sender`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
