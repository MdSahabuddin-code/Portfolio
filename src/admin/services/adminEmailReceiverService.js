// Talks to the dedicated ContactUs-backend service, which stores every
// inbox that should receive a notification email whenever the public
// Contact Us form is submitted. Re-read fresh from the database on every
// submission, so changes saved here take effect immediately with no server
// restart required.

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

export function getReceivers() {
  return request(`/api/email-settings/receivers`, { method: "GET" });
}

export function addReceiver(payload) {
  return request(`/api/email-settings/receivers`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateReceiver(id, payload) {
  return request(`/api/email-settings/receivers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteReceiver(id) {
  return request(`/api/email-settings/receivers/${id}`, { method: "DELETE" });
}
