import { adminRequest, adminFormRequest } from "./adminApiClient";

export function getProjects() {
  return adminRequest("/api/projects", { method: "GET" });
}

export function getProjectById(id) {
  return adminRequest(`/api/projects/${id}`, { method: "GET" });
}

/**
 * `fields`: { title, category, description, githubUrl, liveUrl, featured, published }
 * `imageFile`: optional File object from an <input type="file">.
 */
function buildProjectFormData(fields, imageFile) {
  const formData = new FormData();

  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  if (imageFile) {
    formData.append("image", imageFile);
  }

  return formData;
}

export function createProject(fields, imageFile) {
  return adminFormRequest("/api/projects", {
    method: "POST",
    formData: buildProjectFormData(fields, imageFile),
  });
}

export function updateProject(id, fields, imageFile) {
  return adminFormRequest(`/api/projects/${id}`, {
    method: "PATCH",
    formData: buildProjectFormData(fields, imageFile),
  });
}

export function deleteProject(id) {
  return adminRequest(`/api/projects/${id}`, { method: "DELETE" });
}
