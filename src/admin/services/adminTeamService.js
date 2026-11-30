import { adminRequest } from "./adminApiClient";

export function getTeamMembers() {
  return adminRequest("/api/team", { method: "GET" });
}

export function createTeamMember(payload) {
  return adminRequest("/api/team", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateTeamMember(id, payload) {
  return adminRequest(`/api/team/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteTeamMember(id) {
  return adminRequest(`/api/team/${id}`, { method: "DELETE" });
}
