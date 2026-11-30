import { useCallback, useEffect, useMemo, useState } from "react";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/adminCategoryService";
import NeonCard from "../components/NeonCard";
import { useAdminToast } from "../context/AdminToastContext";

import "../styles/admin-shared.css";
import "../styles/admin-categories.css";

// Category icon rendered inside each Neon Card's orbiting glass circle.
const CATEGORY_ICON = (
  <path d="M3 5a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
);

const EDIT_ICON = (
  <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
);

const DELETE_ICON = (
  <path d="M4 7h16M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2m2 0-1 13a2 2 0 01-2 2H8a2 2 0 01-2-2L5 7h14z" />
);

// Cycle through the Neon Card theme palette so every category card gets a
// distinct, consistent color from the shared 3D card system.
const CARD_THEMES = ["mint", "violet", "solar", "ocean", "prism", "void"];

function AdminCategories() {
  const showToast = useAdminToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | null
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getCategories();
      setCategories(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to load categories right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const filteredCategories = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return categories;
    return categories.filter((item) =>
      item.name?.toLowerCase().includes(term)
    );
  }, [categories, search]);

  function openAddModal() {
    setModalMode("add");
    setName("");
    setFormError("");
  }

  function openEditModal(category) {
    setModalMode("edit");
    setEditingId(category._id);
    setName(category.name || "");
    setFormError("");
  }

  function closeModal() {
    setModalMode(null);
    setEditingId(null);
    setName("");
    setFormError("");
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!name.trim()) {
      setFormError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      if (modalMode === "edit") {
        await updateCategory(editingId, { name: name.trim() });
        showToast("Category updated successfully.", "success");
      } else {
        await createCategory({ name: name.trim() });
        showToast("Category created successfully.", "success");
      }

      closeModal();
      await loadCategories();
    } catch (err) {
      setFormError(err.message || "Unable to save this category.");
      showToast(err.message || "Unable to save this category.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      setDeleting(true);
      setDeleteError("");
      await deleteCategory(id);
      setConfirmDeleteId(null);
      await loadCategories();
      showToast("Category deleted.", "success");
    } catch (err) {
      setDeleteError(
        err.message || "Unable to delete this category right now."
      );
      showToast(
        err.message || "Unable to delete this category right now.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-shared admin-categories">
      <div className="admin-shared-header">
        <div>
          <span className="admin-section-eyebrow">WORKSPACE</span>
          <h2>
            Project <span>Categories</span>
          </h2>
          <p>
            Create and manage the categories your projects are organized
            under. Every project selects one of these categories, so the
            relationship stays consistent across the portfolio.
          </p>
        </div>

        <button
          type="button"
          className="admin-shared-add-btn"
          onClick={openAddModal}
        >
          <span>+</span> Add Category
        </button>
      </div>

      <div className="admin-shared-toolbar">
        <input
          type="text"
          className="admin-shared-search"
          placeholder="Search categories..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {error && <div className="admin-shared-banner">{error}</div>}
      {deleteError && (
        <div className="admin-shared-banner">{deleteError}</div>
      )}

      {loading ? (
        <div className="admin-shared-loading">
          <div className="admin-spinner" />
          <span>Loading categories...</span>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="admin-shared-empty">
          <div className="admin-shared-empty-icon">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M3 7l9-4 9 4-9 4-9-4z" />
              <path d="M3 7v10l9 4 9-4V7" />
              <path d="M12 11v10" />
            </svg>
          </div>
          <h4>No categories yet</h4>
          <p>
            Create your first category so you can start grouping projects
            under it.
          </p>
        </div>
      ) : (
        <section className="admin-neon-categories">
          {filteredCategories.map((category, index) => (
            <NeonCard
              key={category._id}
              theme={CARD_THEMES[index % CARD_THEMES.length]}
              icon={CATEGORY_ICON}
              title={category.name}
              text={category.description || `/${category.slug}`}
              rightSlot={
                <span className="ux-tag" title="Category URL slug">
                  /{category.slug}
                </span>
              }
              actions={[
                {
                  label: "Edit category",
                  icon: EDIT_ICON,
                  onClick: () => openEditModal(category),
                },
                {
                  label: "Delete category",
                  icon: DELETE_ICON,
                  danger: true,
                  onClick: () => {
                    setDeleteError("");
                    setConfirmDeleteId(category._id);
                  },
                },
              ]}
            />
          ))}
        </section>
      )}

      {/* ADD / EDIT MODAL — single "Name" field, Save/Cancel pinned
          top-right of the popup. */}
      {modalMode && (
        <div className="admin-modal-overlay" onClick={closeModal}>
          <div
            className="admin-modal admin-modal-small"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-top-actions">
              <h3>{modalMode === "edit" ? "Edit Category" : "Add Category"}</h3>

              <div className="admin-modal-top-actions-buttons">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="category-form"
                  className="admin-btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>

            <form
              id="category-form"
              className="admin-modal-form"
              onSubmit={handleSave}
            >
              <div className="admin-form-row">
                <label>Category Name</label>
                <input
                  type="text"
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Web Development"
                  required
                />
              </div>

              {formError && (
                <div className="admin-form-error">{formError}</div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION (asks twice, as required) */}
      {confirmDeleteId && (
        <div
          className="admin-modal-overlay"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            className="admin-modal admin-modal-small"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Delete this category?</h3>
            <p className="admin-shared-meta-text">
              This permanently removes the category. If any project is still
              using it, the deletion will be blocked until you reassign or
              remove those projects.
            </p>

            <div className="admin-modal-footer-actions">
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => setConfirmDeleteId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn-danger"
                disabled={deleting}
                onClick={() => handleDelete(confirmDeleteId)}
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;
