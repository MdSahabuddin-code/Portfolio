import { adminRequest } from "./adminApiClient";

export function getServices() {
  return adminRequest("/api/services", { method: "GET" });
}

export function createService(payload) {
  return adminRequest("/api/services", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateService(id, payload) {
  return adminRequest(`/api/services/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteService(id) {
  return adminRequest(`/api/services/${id}`, { method: "DELETE" });
}
