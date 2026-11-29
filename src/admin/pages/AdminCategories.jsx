
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/admin-categories.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const EMPTY_FORM = {
  name: "",
  description: "",
  isActive: true,
};

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function AdminCategories() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const handleSessionError = useCallback(
    (response) => {
      if (response.status === 401 || response.status === 403) {
        navigate("/admin/login", { replace: true });
        return true;
      }

      return false;
    },
    [navigate]
  );

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/categories/admin/all`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (handleSessionError(response)) {
        throw new Error(
          "Your admin session has expired. Please sign in again."
        );
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load categories.");
      }

      setCategories(
        Array.isArray(result.data) ? result.data : []
      );
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [handleSessionError]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesSearch =
        !query ||
        category.name?.toLowerCase().includes(query) ||
        category.slug?.toLowerCase().includes(query) ||
        category.description?.toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "active" && category.isActive) ||
        (activeFilter === "inactive" && !category.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [categories, search, activeFilter]);

  const statistics = useMemo(
    () => ({
      total: categories.length,
      active: categories.filter((category) => category.isActive).length,
      inactive: categories.filter((category) => !category.isActive).length,
    }),
    [categories]
  );

  function openCreateForm() {
    setEditingCategory(null);
    setForm({ ...EMPTY_FORM });
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(category) {
    setEditingCategory(category);

    setForm({
      name: category.name || "",
      description: category.description || "",
      isActive: Boolean(category.isActive),
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingCategory(null);
    setForm({ ...EMPTY_FORM });
    setError("");
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a category name.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      isActive: form.isActive,
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const isEditing = Boolean(editingCategory);

      const url = isEditing
        ? `${API_URL}/api/categories/admin/${editingCategory._id}`
        : `${API_URL}/api/categories/admin/create`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (handleSessionError(response)) {
        throw new Error(
          "Your admin session has expired. Please sign in again."
        );
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            `Unable to ${isEditing ? "update" : "create"} category.`
        );
      }

      setShowForm(false);
      setEditingCategory(null);
      setForm({ ...EMPTY_FORM });

      setSuccess(
        isEditing
          ? "Category updated successfully."
          : "Category created successfully."
      );

      await loadCategories();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(category) {
    const action = category.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(category._id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/categories/admin/${category._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            isActive: !category.isActive,
          }),
        }
      );

      if (handleSessionError(response)) {
        throw new Error(
          "Your admin session has expired. Please sign in again."
        );
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update category status.");
      }

      setSuccess(
        `Category ${action}d successfully.`
      );

      await loadCategories();
    } catch (err) {
      setError(err.message || "Unable to update category status.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(category) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/categories/admin/${category._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (handleSessionError(response)) {
        throw new Error(
          "Your admin session has expired. Please sign in again."
        );
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete category.");
      }

      setSuccess("Category deleted successfully.");
      await loadCategories();
    } catch (err) {
      setError(err.message || "Unable to delete category.");
    }
  }

  return (
    <section className="admin-categories">
      {/* PAGE HEADING */}

      <div className="admin-categories-heading">
        <div>
          <span className="admin-categories-eyebrow">
            CONTENT MANAGEMENT / WORKSPACE
          </span>

          <h1>Categories</h1>

          <p>
            Organize your portfolio projects with manageable categories.
          </p>
        </div>

        <button
          type="button"
          className="admin-categories-primary-btn"
          onClick={openCreateForm}
        >
          <span>＋</span> Add New Category
        </button>
      </div>

      {/* ALERTS */}

      {success && (
        <div className="admin-categories-alert success" role="status">
          {success}

          <button type="button" onClick={() => setSuccess("")}>
            ×
          </button>
        </div>
      )}

      {error && !showForm && (
        <div className="admin-categories-alert error" role="alert">
          {error}

          <button type="button" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="admin-categories-stats">
        <article className="admin-category-stat">
          <span>TOTAL CATEGORIES</span>
          <strong>{statistics.total.toString().padStart(2, "0")}</strong>
          <small>All portfolio categories</small>
        </article>

        <article className="admin-category-stat">
          <span>ACTIVE</span>
          <strong>{statistics.active.toString().padStart(2, "0")}</strong>
          <small>Available for public use</small>
        </article>

        <article className="admin-category-stat">
          <span>INACTIVE</span>
          <strong>{statistics.inactive.toString().padStart(2, "0")}</strong>
          <small>Hidden from public listings</small>
        </article>
      </div>

      {/* WORKSPACE */}

      <div className="admin-categories-workspace">
        <div className="admin-categories-toolbar">
          <div>
            <span className="admin-categories-eyebrow">YOUR WORKSPACE</span>
            <h2>All Categories</h2>
          </div>

          <div className="admin-categories-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search categories..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {/* FILTERS */}

        <div className="admin-categories-filters">
          {[
            ["all", "All Categories"],
            ["active", "Active"],
            ["inactive", "Inactive"],
          ].map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={activeFilter === value ? "active" : ""}
              onClick={() => setActiveFilter(value)}
            >
              {label}
            </button>
          ))}

          <span className="admin-categories-result-count">
            {filteredCategories.length}{" "}
            {filteredCategories.length === 1 ? "CATEGORY" : "CATEGORIES"}
          </span>
        </div>

        {/* CONTENT */}

        {loading ? (
          <div className="admin-categories-state">
            <div className="admin-categories-loader" />
            <p>Loading your categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="admin-categories-state">
            <span className="admin-categories-empty-icon">◇</span>

            <h3>
              {categories.length === 0
                ? "Your workspace is ready"
                : "No categories found"}
            </h3>

            <p>
              {categories.length === 0
                ? "Create your first category to start organizing your portfolio projects."
                : "Try changing your search or selected filter."}
            </p>

            {categories.length === 0 && (
              <button
                type="button"
                className="admin-categories-primary-btn"
                onClick={openCreateForm}
              >
                ＋ Create Your First Category
              </button>
            )}
          </div>
        ) : (
          <div className="admin-categories-table-wrapper">
            <table className="admin-categories-table">
              <thead>
                <tr>
                  <th>CATEGORY</th>
                  <th>DESCRIPTION</th>
                  <th>STATUS</th>
                  <th>LAST UPDATED</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category._id}>
                    <td>
                      <div className="admin-category-title-cell">
                        <div className="admin-category-icon">◈</div>

                        <div>
                          <strong>{category.name}</strong>
                          <small>{category.slug}</small>
                        </div>
                      </div>
                    </td>

                    <td className="admin-category-description">
                      {category.description || "—"}
                    </td>

                    <td>
                      <span
                        className={`admin-category-status ${
                          category.isActive ? "active" : "inactive"
                        }`}
                      >
                        <i />
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="admin-category-date">
                      {formatDate(category.updatedAt || category.createdAt)}
                    </td>

                    <td>
                      <div className="admin-category-actions">
                        <button
                          type="button"
                          onClick={() => openEditForm(category)}
                          aria-label={`Edit ${category.name}`}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="toggle"
                          onClick={() => handleToggleStatus(category)}
                          disabled={updatingId === category._id}
                        >
                          {updatingId === category._id
                            ? "Saving..."
                            : category.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </button>

                        <button
                          type="button"
                          className="delete"
                          onClick={() => handleDelete(category)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}

      {showForm && (
        <div
          className="admin-category-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="admin-category-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-category-form-title"
          >
            <div className="admin-category-modal-header">
              <div>
                <span className="admin-categories-eyebrow">
                  CATEGORY WORKSPACE
                </span>

                <h2 id="admin-category-form-title">
                  {editingCategory ? "Edit Category" : "Create New Category"}
                </h2>

                <p>
                  Define a category to organize your portfolio projects.
                </p>
              </div>

              <button
                type="button"
                className="admin-category-modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            {error && (
              <div className="admin-categories-alert error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="admin-category-form">
              <div className="admin-category-form-grid">
                <div className="admin-category-form-field full">
                  <label htmlFor="categoryName">CATEGORY NAME *</label>

                  <input
                    id="categoryName"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Web Development"
                    maxLength={100}
                    required
                  />

                  <small>
                    The category slug will be generated automatically.
                  </small>
                </div>

                <div className="admin-category-form-field full">
                  <label htmlFor="categoryDescription">
                    DESCRIPTION
                  </label>

                  <textarea
                    id="categoryDescription"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe what this category represents..."
                    rows="4"
                    maxLength={500}
                  />
                </div>
              </div>

              <div className="admin-category-form-options">
                <label>
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={form.isActive}
                    onChange={handleChange}
                  />

                  <span>
                    <strong>Active Category</strong>
                    <small>
                      Make this category available in public listings.
                    </small>
                  </span>
                </label>
              </div>

              <div className="admin-category-form-footer">
                <button
                  type="button"
                  className="admin-category-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-categories-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Save Changes"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

export default AdminCategories;
