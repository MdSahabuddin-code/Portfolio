import { adminRequest, adminFormRequest } from "./adminApiClient";

export function getMedia() {
  return adminRequest("/api/media", { method: "GET" });
}

export function uploadMedia({ name, alt }, file) {
  const formData = new FormData();
  if (name) formData.append("name", name);
  if (alt) formData.append("alt", alt);
  formData.append("file", file);

  return adminFormRequest("/api/media", { method: "POST", formData });
}

export function updateMedia(id, payload) {
  return adminRequest(`/api/media/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteMedia(id) {
  return adminRequest(`/api/media/${id}`, { method: "DELETE" });
}
