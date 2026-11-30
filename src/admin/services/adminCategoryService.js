import { adminRequest } from "./adminApiClient";

export function getCategories() {
  return adminRequest("/api/categories", { method: "GET" });
}

export function createCategory(payload) {
  return adminRequest("/api/categories", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCategory(id, payload) {
  return adminRequest(`/api/categories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteCategory(id) {
  return adminRequest(`/api/categories/${id}`, { method: "DELETE" });
}
