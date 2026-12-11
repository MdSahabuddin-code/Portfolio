
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

async function adminContactRequest(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/contact${endpoint}`, {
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
      result.message || "You do not have permission to access this section."
    );
    error.status = 403;
    throw error;
  }

  if (!response.ok || !result.success) {
    const error = new Error(
      result.message || "Something went wrong. Please try again."
    );
    error.status = response.status;
    throw error;
  }

  return result;
}

// Get contact messages
export async function getContactMessages({
  page = 1,
  limit = 100,
} = {}) {
  return adminContactRequest(
    `?page=${page}&limit=${limit}`
  );
}

// Create a manual contact entry
export async function createContactMessage(formData) {
  return adminContactRequest("/manual", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

// Update contact details, admin note or status
export async function updateContactMessage(id, updates) {
  return adminContactRequest(`/${id}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

// Delete a contact entry
export async function deleteContactMessage(id) {
  return adminContactRequest(`/${id}`, {
    method: "DELETE",
  });
}
