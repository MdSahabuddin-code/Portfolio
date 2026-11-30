// Talks to the dedicated ContactUs-backend service, which stores every
// submission from the public website's contact form (and any entry an
// admin logs manually from this dashboard).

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

export function getContactMessages({ page = 1, limit = 50 } = {}) {
  return request(`/api/contact?page=${page}&limit=${limit}`, { method: "GET" });
}

export function getContactMessageById(id) {
  return request(`/api/contact/${id}`, { method: "GET" });
}

export function createContactMessage(payload) {
  return request(`/api/contact/admin`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateContactMessage(id, payload) {
  return request(`/api/contact/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteContactMessage(id) {
  return request(`/api/contact/${id}`, { method: "DELETE" });
}
