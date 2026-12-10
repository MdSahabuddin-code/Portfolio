
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001"
).replace(/\/$/, "");

async function fetchPublicData(endpoint, errorMessage) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch {
    const networkError = new Error(
      "Unable to connect to the server. Please try again."
    );
    networkError.code = "NETWORK_ERROR";
    throw networkError;
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok || !result.success) {
    throw new Error(result.message || errorMessage);
  }

  return Array.isArray(result.data) ? result.data : [];
}

export async function getPublicProjects() {
  return fetchPublicData(
    "/api/projects",
    "Failed to fetch projects."
  );
}

export async function getPublicCategories() {
  return fetchPublicData(
    "/api/categories",
    "Failed to fetch categories."
  );
}

export function getProjectImageUrl(imagePath) {
  if (!imagePath || typeof imagePath !== "string") {
    return "";
  }

  const trimmedPath = imagePath.trim();

  if (
    trimmedPath.startsWith("http://") ||
    trimmedPath.startsWith("https://") ||
    trimmedPath.startsWith("data:") ||
    trimmedPath.startsWith("//")
  ) {
    return trimmedPath;
  }

  return `${API_BASE_URL}/${trimmedPath.replace(/^\/+/, "")}`;
}
