
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useAdminNotification } from "../context/AdminNotificationContext";

import "../styles/admin-user.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

const EDIT_ROLE_OPTIONS = [
  { value: "super_admin", label: "Super Admin" },
  ...ROLE_OPTIONS,
];

const PERMISSION_GROUPS = [
  {
    title: "Projects",
    key: "projects",
    permissions: ["view", "create", "edit", "delete"],
  },
  {
    title: "Categories",
    key: "categories",
    permissions: ["view", "create", "edit", "delete"],
  },
  {
    title: "Team Members",
    key: "team_members",
    permissions: ["view", "create", "edit", "delete"],
  },
  {
    title: "Media Library",
    key: "media",
    permissions: ["view", "upload", "delete"],
  },
  {
    title: "Contacts & Emails",
    key: "contacts",
    permissions: ["view", "create", "edit", "delete"],
  },
  {
    title: "Settings",
    key: "settings",
    permissions: ["view", "edit"],
  },
  {
    title: "System",
    key: "system",
    permissions: ["view"],
  },
  {
    title: "Admin Users",
    key: "admin_users",
    permissions: ["view", "create", "edit", "deactivate"],
  },
  {
    title: "Roles",
    key: "roles",
    permissions: ["view", "manage"],
  },
];

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "editor",
  permissions: [],
};

const formatRole = (role) => {
  if (!role) return "Unknown";

  return role
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

function AdminUser() {
  const { admin: currentAdmin, isSuperAdmin } = useAdminAuth();
  const { showNotification } = useAdminNotification();

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyAdminId, setBusyAdminId] = useState(null);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/admin-users`, {
        method: "GET",
        credentials: "include",
      });

      if (response.status === 401) {
        showNotification(
          "Your session has expired. Please log in again.",
          "warning"
        );
        return;
      }

      if (response.status === 403) {
        showNotification(
          "You don't have permission to view administrator accounts.",
          "error"
        );
        return;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load administrator accounts."
        );
      }

      setAdmins(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to load administrator accounts.");
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const stats = useMemo(() => {
    return {
      total: admins.length,
      active: admins.filter((item) => item.isActive).length,
      inactive: admins.filter((item) => !item.isActive).length,
      superAdmins: admins.filter(
        (item) => item.role === "super_admin"
      ).length,
    };
  }, [admins]);

  const filteredAdmins = useMemo(() => {
    return admins.filter((item) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        item.name?.toLowerCase().includes(searchValue) ||
        item.email?.toLowerCase().includes(searchValue);

      const matchesRole =
        roleFilter === "all" || item.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.isActive) ||
        (statusFilter === "inactive" && !item.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [admins, search, roleFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingAdmin(null);
    setForm({ ...emptyForm });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingAdmin(item);

    const existingPermissions = item.permissions || [];

    setForm({
      name: item.name || "",
      email: item.email || "",
      password: "",
      role: item.role || "editor",
      permissions:
        item.role === "viewer"
          ? existingPermissions.filter((permission) =>
              permission.endsWith(":view")
            )
          : existingPermissions,
    });

    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;

    setModalOpen(false);
    setEditingAdmin(null);
    setForm({ ...emptyForm });
  };

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Manage individual permissions and their View dependency.
  const togglePermission = (permission) => {
    setForm((previous) => {
      const [module, action] = permission.split(":");
      const viewPermission = `${module}:view`;
      const exists = previous.permissions.includes(permission);

      if (exists) {
        const updatedPermissions = previous.permissions.filter(
          (item) => item !== permission
        );

        const hasOtherAction = updatedPermissions.some(
          (item) =>
            item.startsWith(`${module}:`) &&
            item !== viewPermission
        );

        if (action === "view" && hasOtherAction) {
          return {
            ...previous,
            permissions: [
              ...updatedPermissions,
              viewPermission,
            ],
          };
        }

        if (action !== "view" && hasOtherAction) {
          return {
            ...previous,
            permissions: [
              ...updatedPermissions.filter(
                (item) => item !== viewPermission
              ),
              viewPermission,
            ],
          };
        }

        return {
          ...previous,
          permissions: updatedPermissions.filter(
            (item) =>
              item !== viewPermission ||
              action === "view"
          ),
        };
      }

      const updatedPermissions = new Set(previous.permissions);

      updatedPermissions.add(permission);

      if (action !== "view") {
        updatedPermissions.add(viewPermission);
      }

      return {
        ...previous,
        permissions: [...updatedPermissions],
      };
    });
  };

  // Select or deselect all visible permissions in a module.
  const togglePermissionGroup = (group, visiblePermissions) => {
    const groupPermissions = visiblePermissions.map(
      (permission) => `${group.key}:${permission}`
    );

    setForm((previous) => {
      const allSelected = groupPermissions.every((permission) =>
        previous.permissions.includes(permission)
      );

      let updatedPermissions;

      if (allSelected) {
        updatedPermissions = previous.permissions.filter(
          (permission) => !groupPermissions.includes(permission)
        );
      } else {
        updatedPermissions = [
          ...new Set([
            ...previous.permissions,
            ...groupPermissions,
          ]),
        ];
      }

      // Every selected non-view permission requires View.
      const hasOtherAction = updatedPermissions.some(
        (permission) =>
          permission.startsWith(`${group.key}:`) &&
          permission !== `${group.key}:view`
      );

      if (hasOtherAction) {
        updatedPermissions = [
          ...new Set([
            ...updatedPermissions,
            `${group.key}:view`,
          ]),
        ];
      }

      return {
        ...previous,
        permissions: updatedPermissions,
      };
    });
  };

  // Change role and clean up permissions when necessary.
  const handleRoleChange = (role) => {
    setForm((previous) => {
      let permissions = previous.permissions;

      if (role === "super_admin") {
        permissions = [];
      } else if (role === "viewer") {
        permissions = permissions.filter((permission) =>
          permission.endsWith(":view")
        );
      }

      return {
        ...previous,
        role,
        permissions,
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Please complete the name and email fields.");
      return;
    }

    if (!editingAdmin && form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    if (
      editingAdmin &&
      editingAdmin.role === "super_admin" &&
      form.role !== "super_admin" &&
      editingAdmin.isActive &&
      stats.superAdmins <= 1
    ) {
      setError("The last active Super Admin cannot be demoted.");
      return;
    }

    const isOwnAccount =
      editingAdmin &&
      String(editingAdmin.id) === String(currentAdmin?.id);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
    };

    if (editingAdmin) {
      if (!isOwnAccount) {
        payload.role = form.role;
        payload.permissions =
          form.role === "super_admin" ? [] : form.permissions;
      }
    } else {
      payload.password = form.password;
      payload.role = form.role;
      payload.permissions =
        form.role === "super_admin" ? [] : form.permissions;
    }

    setSubmitting(true);

    try {
      const url = editingAdmin
        ? `${API_URL}/api/admin-users/${editingAdmin.id}`
        : `${API_URL}/api/admin-users`;

      const response = await fetch(url, {
        method: editingAdmin ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        showNotification(
          "Your session has expired. Please log in again.",
          "warning"
        );
        return;
      }

      if (response.status === 403) {
        showNotification(
          "You don't have permission to manage administrator accounts.",
          "error"
        );
        return;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to save admin account."
        );
      }

      setModalOpen(false);
      setEditingAdmin(null);
      setForm({ ...emptyForm });

      showNotification(
        result.message ||
          (editingAdmin
            ? "Admin account updated successfully."
            : "Admin account created successfully."),
        "success"
      );

      await loadAdmins();
    } catch (err) {
      showNotification(
        err.message || "Something went wrong.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (item) => {
    const nextStatus = !item.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${item.name}'s account?`
    );

    if (!confirmed) return;

    setError("");
    setBusyAdminId(item.id);

    try {
      const response = await fetch(
        `${API_URL}/api/admin-users/${item.id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isActive: nextStatus }),
        }
      );

      if (response.status === 401) {
        showNotification(
          "Your session has expired. Please log in again.",
          "warning"
        );
        return;
      }

      if (response.status === 403) {
        showNotification(
          "You don't have permission to change administrator account status.",
          "error"
        );
        return;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update account status."
        );
      }

      showNotification(
        result.message || "Account status updated.",
        "success"
      );

      await loadAdmins();
    } catch (err) {
      showNotification(
        err.message || "Unable to update account status.",
        "error"
      );
    } finally {
      setBusyAdminId(null);
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="admin-users-page">
        <div className="admin-users-access-denied">
          <span>ACCESS RESTRICTED</span>
          <h2>Super Admin access required</h2>
          <p>
            You do not have permission to manage administrator accounts.
          </p>
        </div>
      </div>
    );
  }

  const isEditingOwnAccount =
    editingAdmin &&
    String(editingAdmin.id) === String(currentAdmin?.id);

  return (
    <div className="admin-users-page">
      {/* PAGE HEADER */}
      <div className="admin-users-heading">
        <div>
          <span className="admin-users-eyebrow">
            SYSTEM MANAGEMENT
          </span>
          <h1>Admin Users</h1>
          <p>
            Manage administrator accounts, roles and access permissions.
          </p>
        </div>

        <button
          className="admin-users-primary-btn"
          onClick={openCreateModal}
        >
          <span>＋</span> Create Admin
        </button>
      </div>

      {/* OVERVIEW */}
      <div className="admin-users-stats">
        <div className="admin-users-stat-card">
          <span>Total Administrators</span>
          <strong>{stats.total}</strong>
          <small>All registered accounts</small>
        </div>

        <div className="admin-users-stat-card">
          <span>Active Accounts</span>
          <strong>{stats.active}</strong>
          <small>Currently enabled</small>
        </div>

        <div className="admin-users-stat-card">
          <span>Inactive Accounts</span>
          <strong>{stats.inactive}</strong>
          <small>Access disabled</small>
        </div>

        <div className="admin-users-stat-card">
          <span>Super Admins</span>
          <strong>{stats.superAdmins}</strong>
          <small>Full system access</small>
        </div>
      </div>

      {/* TABLE SECTION */}
      <section className="admin-users-panel">
        <div className="admin-users-panel-heading">
          <div>
            <h2>Administrator Accounts</h2>
            <p>View and manage all registered administrators.</p>
          </div>

          <span className="admin-users-count">
            {filteredAdmins.length} ACCOUNT
            {filteredAdmins.length !== 1 ? "S" : ""}
          </span>
        </div>

        {/* FILTERS */}
        <div className="admin-users-filters">
          <div className="admin-users-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search by name or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="editor">Editor</option>
            <option value="viewer">Viewer</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            className="admin-users-refresh-btn"
            onClick={loadAdmins}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {/* TABLE */}
        <div className="admin-users-table-wrapper">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>ADMINISTRATOR</th>
                <th>ROLE</th>
                <th>PERMISSIONS</th>
                <th>STATUS</th>
                <th>CREATED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="admin-users-empty">
                    Loading administrator accounts...
                  </td>
                </tr>
              ) : filteredAdmins.length === 0 ? (
                <tr>
                  <td colSpan="6" className="admin-users-empty">
                    No administrator accounts found.
                  </td>
                </tr>
              ) : (
                filteredAdmins.map((item) => {
                  const isCurrentAdmin =
                    String(item.id) === String(currentAdmin?.id);

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="admin-users-identity">
                          <div className="admin-users-avatar">
                            {item.name?.charAt(0)?.toUpperCase() || "A"}
                          </div>

                          <div>
                            <strong>
                              {item.name}
                              {isCurrentAdmin && (
                                <span className="admin-users-you">
                                  YOU
                                </span>
                              )}
                            </strong>
                            <small>{item.email}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`admin-users-role role-${item.role}`}
                        >
                          {formatRole(item.role)}
                        </span>
                      </td>

                      <td>
                        {item.role === "super_admin" ? (
                          <span className="admin-users-full-access">
                            Full access
                          </span>
                        ) : (
                          <span className="admin-users-permission-count">
                            {(item.permissions || []).length} permissions
                          </span>
                        )}
                      </td>

                      <td>
                        <span
                          className={`admin-users-status ${
                            item.isActive ? "active" : "inactive"
                          }`}
                        >
                          <span />
                          {item.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <span className="admin-users-date">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString()
                            : "—"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-users-actions">
                          <button
                            className="admin-users-edit-btn"
                            onClick={() => openEditModal(item)}
                          >
                            Edit
                          </button>

                          <button
                            className={`admin-users-status-btn ${
                              item.isActive ? "deactivate" : "activate"
                            }`}
                            disabled={
                              isCurrentAdmin || busyAdminId === item.id
                            }
                            title={
                              isCurrentAdmin
                                ? "You cannot deactivate your own account."
                                : ""
                            }
                            onClick={() => handleStatusChange(item)}
                          >
                            {busyAdminId === item.id
                              ? "Please wait..."
                              : item.isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div
          className="admin-users-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="admin-users-modal">
            <div className="admin-users-modal-header">
              <div>
                <span className="admin-users-eyebrow">
                  {editingAdmin ? "ACCOUNT MANAGEMENT" : "NEW ACCOUNT"}
                </span>

                <h2>
                  {editingAdmin
                    ? "Edit Administrator"
                    : "Create Administrator"}
                </h2>

                <p>
                  {editingAdmin
                    ? "Update account details and access permissions."
                    : "Create a new administrator account for S-DevWorks."}
                </p>
              </div>

              <button
                className="admin-users-modal-close"
                onClick={closeModal}
                disabled={submitting}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <div className="admin-users-alert error">
                  {error}
                </div>
              )}

              <div className="admin-users-form-grid">
                <label>
                  Full Name
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateForm("name", event.target.value)
                    }
                    placeholder="Enter full name"
                    minLength={2}
                    maxLength={80}
                    required
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      updateForm("email", event.target.value)
                    }
                    placeholder="admin@example.com"
                    maxLength={254}
                    required
                  />
                </label>
              </div>

              {!editingAdmin && (
                <label className="admin-users-password-field">
                  Initial Password
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) =>
                      updateForm("password", event.target.value)
                    }
                    placeholder="Minimum 12 characters"
                    minLength={12}
                    autoComplete="new-password"
                    required
                  />
                  <small>
                    Password must contain at least 12 characters.
                  </small>
                </label>
              )}

              {isEditingOwnAccount ? (
                <div className="admin-users-own-account-note">
                  You can update your own name and email, but you cannot
                  change your own role or permissions.
                </div>
              ) : (
                <>
                  <label className="admin-users-role-field">
                    Administrator Role
                    <select
                      value={form.role}
                      onChange={(event) =>
                        handleRoleChange(event.target.value)
                      }
                    >
                      {(editingAdmin
                        ? EDIT_ROLE_OPTIONS
                        : ROLE_OPTIONS
                      ).map((role) => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  {form.role === "super_admin" ? (
                    <div className="admin-users-superadmin-note">
                      Super Admin accounts automatically have full access.
                      Individual permissions are not required.
                    </div>
                  ) : (
                    <div className="admin-users-permissions-section">
                      <div className="admin-users-permissions-heading">
                        <div>
                          <h3>Access Permissions</h3>
                          <p>
                            Select the modules and actions this administrator
                            can access.
                          </p>
                        </div>

                        <span>
                          {form.permissions.length} selected
                        </span>
                      </div>

                      <div className="admin-users-permission-groups">
                        {PERMISSION_GROUPS.map((group) => {
                          const visiblePermissions =
                            form.role === "viewer"
                              ? group.permissions.filter(
                                  (permission) => permission === "view"
                                )
                              : form.role === "editor"
                                ? group.permissions.filter((permission) =>
                                    ["view", "create", "edit"].includes(
                                      permission
                                    )
                                  )
                                : group.permissions;

                          const groupPermissions = visiblePermissions.map(
                            (permission) =>
                              `${group.key}:${permission}`
                          );

                          const allSelected =
                            groupPermissions.length > 0 &&
                            groupPermissions.every((permission) =>
                              form.permissions.includes(permission)
                            );

                          return (
                            <div
                              className="admin-users-permission-group"
                              key={group.key}
                            >
                              <label className="admin-users-group-heading">
                                <input
                                  type="checkbox"
                                  checked={allSelected}
                                  onChange={() =>
                                    togglePermissionGroup(
                                      group,
                                      visiblePermissions
                                    )
                                  }
                                />
                                <strong>{group.title}</strong>
                              </label>

                              <div className="admin-users-permission-options">
                                {visiblePermissions.map((permission) => {
                                  const permissionKey =
                                    `${group.key}:${permission}`;

                                  return (
                                    <label key={permissionKey}>
                                      <input
                                        type="checkbox"
                                        checked={form.permissions.includes(
                                          permissionKey
                                        )}
                                        onChange={() =>
                                          togglePermission(permissionKey)
                                        }
                                      />

                                      <span>
                                        {permission
                                          .replace("_", " ")
                                          .replace(/\b\w/g, (letter) =>
                                            letter.toUpperCase()
                                          )}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="admin-users-modal-actions">
                <button
                  type="button"
                  className="admin-users-cancel-btn"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-users-primary-btn"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingAdmin
                      ? "Save Changes"
                      : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUser;
