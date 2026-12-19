
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/admin-client-stories.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const EMPTY_FORM = {
  slug: "",
  category: "",
  client: "",
  shortTitle: "",
  deliverable: "",
  snippet: "",
  message: "",
  reviewer: "",
  credit: "",
  palette: {
    bg: "#171717",
    motifColor: "#D6BD8B",
    fg: "#F3EFE6",
    accent: "#9B7942",
    tag: "#D6BD8B",
  },
  status: "draft",
  featured: false,
  sortOrder: 0,
};

const FILTER_OPTIONS = [
  { value: "all", label: "All Stories" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
];

const PALETTE_FIELDS = [
  { key: "bg", label: "Background" },
  { key: "motifColor", label: "Motif Color" },
  { key: "fg", label: "Foreground" },
  { key: "accent", label: "Accent" },
  { key: "tag", label: "Tag Color" },
];

function getErrorMessage(data, fallback) {
  return data?.message || fallback;
}

function getInitialForm(story = null) {
  if (!story) {
    return {
      ...EMPTY_FORM,
      palette: { ...EMPTY_FORM.palette },
    };
  }

  return {
    slug: story.slug || "",
    category: story.category || "",
    client: story.client || "",
    shortTitle: story.shortTitle || "",
    deliverable: story.deliverable || "",
    snippet: story.snippet || "",
    message: story.message || "",
    reviewer: story.reviewer || "",
    credit: story.credit || "",
    palette: {
      ...EMPTY_FORM.palette,
      ...(story.palette || {}),
    },
    status: story.status || "draft",
    featured: Boolean(story.featured),
    sortOrder: Number(story.sortOrder ?? 0),
  };
}

export default function AdminClientStories() {
  const navigate = useNavigate();

  const [stories, setStories] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStory, setEditingStory] = useState(null);
  const [form, setForm] = useState(getInitialForm());

  // ========================================
  // API REQUEST HELPER
  // ========================================

  const apiRequest = useCallback(
    async (endpoint, options = {}) => {
      const response = await fetch(`${API_URL}${endpoint}`, {
        credentials: "include",
        ...options,
        headers: {
          ...(options.body
            ? { "Content-Type": "application/json" }
            : {}),
          ...options.headers,
        },
      });

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (response.status === 401) {
        navigate("/admin/login");
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      if (response.status === 403) {
        throw new Error(
          "You do not have permission to manage this content."
        );
      }

      if (!response.ok || data.success === false) {
        throw new Error(
          getErrorMessage(
            data,
            "Something went wrong. Please try again."
          )
        );
      }

      return data;
    },
    [navigate]
  );

  // ========================================
  // FETCH STORIES
  // ========================================

  const fetchStories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(
        "/api/client-stories/admin/all"
      );

      setStories(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      setError(err.message || "Failed to load client stories.");
    } finally {
      setLoading(false);
    }
  }, [apiRequest]);

  // ========================================
  // FETCH CENTRAL CATEGORIES
  // ========================================

  const fetchCategories = useCallback(async () => {
    setCategoriesLoading(true);

    try {
      const data = await apiRequest(
        "/api/categories/admin/all"
      );

      setCategories(
        Array.isArray(data.data) ? data.data : []
      );
    } catch (err) {
      setError(err.message || "Failed to load categories.");
    } finally {
      setCategoriesLoading(false);
    }
  }, [apiRequest]);

  useEffect(() => {
    fetchStories();
    fetchCategories();
  }, [fetchStories, fetchCategories]);

  // ========================================
  // ACTIVE CATEGORIES
  // ========================================

  const activeCategories = useMemo(
    () =>
      categories
        .filter((category) => category.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  // ========================================
  // SELECTED CATEGORY
  // ========================================

  const selectedCategory = useMemo(
    () =>
      categories.find(
        (category) => category.name === form.category
      ) || null,
    [categories, form.category]
  );

  const selectedVolume = selectedCategory
    ? String(selectedCategory.sortOrder).padStart(2, "0")
    : "—";

  // ========================================
  // FILTERED STORIES
  // ========================================

  const filteredStories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return stories.filter((story) => {
      const matchesSearch =
        !query ||
        [
          story.client,
          story.shortTitle,
          story.deliverable,
          story.category,
          story.volume,
        ].some((value) =>
          value?.toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "all" ||
        story.status === statusFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        story.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    });
  }, [stories, search, statusFilter, categoryFilter]);

  // ========================================
  // CATEGORY DISPLAY NAME
  // ========================================

  const getCategoryName = (categoryName) => {
    const category = categories.find(
      (item) => item.name === categoryName
    );

    return category?.name || categoryName || "Uncategorized";
  };

  // ========================================
  // STATISTICS
  // ========================================

  const stats = useMemo(
    () => ({
      total: stories.length,
      published: stories.filter(
        (story) => story.status === "published"
      ).length,
      drafts: stories.filter(
        (story) => story.status === "draft"
      ).length,
      featured: stories.filter(
        (story) => story.featured
      ).length,
    }),
    [stories]
  );

  // ========================================
  // NOTIFICATIONS
  // ========================================

  const showSuccess = (message) => {
    setSuccess(message);
    setError("");

    window.setTimeout(() => {
      setSuccess("");
    }, 3500);
  };

  const showError = (message) => {
    setError(message);
    setSuccess("");
  };

  // ========================================
  // MODAL CONTROLS
  // ========================================

  const openCreateModal = () => {
    setEditingStory(null);
    setForm(getInitialForm());
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (story) => {
    setEditingStory(story);
    setForm(getInitialForm(story));
    setError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingStory(null);
    setForm(getInitialForm());
  };

  // ========================================
  // FORM HANDLERS
  // ========================================

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : name === "sortOrder"
            ? Number(value)
            : value,
    }));
  };

  const handlePaletteChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      palette: {
        ...previous.palette,
        [name]: value,
      },
    }));
  };

  // ========================================
  // CREATE / UPDATE STORY
  // ========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        category: form.category.trim(),
        client: form.client.trim(),
        shortTitle: form.shortTitle.trim(),
        deliverable: form.deliverable.trim(),
        snippet: form.snippet.trim(),
        message: form.message.trim(),
        reviewer: form.reviewer.trim(),
        credit: form.credit.trim(),
        sortOrder: Number(form.sortOrder),
      };

      const isEditing = Boolean(editingStory);

      const endpoint = isEditing
        ? `/api/client-stories/admin/${editingStory._id}`
        : "/api/client-stories/admin/create";

      const data = await apiRequest(endpoint, {
        method: isEditing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setIsModalOpen(false);
      setEditingStory(null);
      setForm(getInitialForm());

      await Promise.all([
        fetchStories(),
        fetchCategories(),
      ]);

      showSuccess(
        data.message ||
          (isEditing
            ? "Client story updated successfully."
            : "Client story created successfully.")
      );
    } catch (err) {
      showError(
        err.message || "Unable to save the client story."
      );
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // PUBLISH / UNPUBLISH
  // ========================================

  const handleStatusChange = async (story) => {
    const nextStatus =
      story.status === "published" ? "draft" : "published";

    const action =
      nextStatus === "published"
        ? "publish"
        : "move back to drafts";

    if (
      !window.confirm(
        `Are you sure you want to ${action} "${story.client}"?`
      )
    ) {
      return;
    }

    try {
      const data = await apiRequest(
        `/api/client-stories/admin/${story._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      await fetchStories();

      showSuccess(
        data.message || `Story ${nextStatus} successfully.`
      );
    } catch (err) {
      showError(
        err.message || "Unable to update story status."
      );
    }
  };

  // ========================================
  // DELETE STORY
  // ========================================

  const handleDelete = async (story) => {
    const confirmed = window.confirm(
      `Delete "${story.client}" permanently?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      const data = await apiRequest(
        `/api/client-stories/admin/${story._id}`,
        { method: "DELETE" }
      );

      await fetchStories();

      showSuccess(
        data.message || "Client story deleted successfully."
      );
    } catch (err) {
      showError(
        err.message || "Unable to delete the client story."
      );
    }
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="admin-client-stories">
      {/* PAGE HEADER */}

      <div className="admin-client-stories-header">
        <div>
          <span className="admin-client-stories-eyebrow">
            CONTENT MANAGEMENT
          </span>

          <h1>Client Chronicles</h1>

          <p>
            Manage client stories, feedback, and project experiences
            displayed on your website.
          </p>
        </div>

        <button
          type="button"
          className="admin-client-stories-primary-btn"
          onClick={openCreateModal}
          disabled={categoriesLoading || activeCategories.length === 0}
        >
          <span>+</span> Add New Story
        </button>
      </div>

      {/* NOTIFICATIONS */}

      {error && (
        <div className="admin-client-stories-alert admin-client-stories-alert--error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-client-stories-alert admin-client-stories-alert--success">
          {success}
        </div>
      )}

      {/* STATISTICS */}

      <div className="admin-client-stories-stats">
        <div className="admin-client-stories-stat">
          <span>Total Stories</span>
          <strong>{stats.total}</strong>
        </div>

        <div className="admin-client-stories-stat">
          <span>Published</span>
          <strong>{stats.published}</strong>
        </div>

        <div className="admin-client-stories-stat">
          <span>Drafts</span>
          <strong>{stats.drafts}</strong>
        </div>

        <div className="admin-client-stories-stat">
          <span>Featured</span>
          <strong>{stats.featured}</strong>
        </div>
      </div>

      {/* STORIES WORKSPACE */}

      <section className="admin-client-stories-workspace">
        <div className="admin-client-stories-toolbar">
          <div className="admin-client-stories-search">
            <input
              type="search"
              placeholder="Search client, title, or deliverable..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="admin-client-stories-filters">
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              {FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
            >
              <option value="all">All Categories</option>

              {categories.map((category) => (
                <option
                  key={category._id}
                  value={category.name}
                >
                  {category.name}
                  {!category.isActive ? " (Inactive)" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TABLE */}

        {loading ? (
          <div className="admin-client-stories-loading">
            Loading client stories...
          </div>
        ) : filteredStories.length === 0 ? (
          <div className="admin-client-stories-empty">
            <h3>No client stories found</h3>

            <p>
              {stories.length === 0
                ? "Create your first Client Chronicle to get started."
                : "Try changing your search or filters."}
            </p>

            {stories.length === 0 && (
              <button
                type="button"
                className="admin-client-stories-primary-btn"
                onClick={openCreateModal}
                disabled={categoriesLoading || activeCategories.length === 0}
              >
                Add Your First Story
              </button>
            )}
          </div>
        ) : (
          <div className="admin-client-stories-table-wrap">
            <table className="admin-client-stories-table">
              <thead>
                <tr>
                  <th>Volume</th>
                  <th>Client / Story</th>
                  <th>Category</th>
                  <th>Display Order</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStories.map((story) => (
                  <tr key={story._id}>
                    <td>
                      <span className="admin-client-stories-volume">
                        {story.volume || "—"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-client-stories-client">
                        <strong>{story.client}</strong>
                        <span>{story.shortTitle}</span>
                      </div>
                    </td>

                    <td>{getCategoryName(story.category)}</td>

                    <td>{story.sortOrder ?? 0}</td>

                    <td>
                      <span
                        className={`admin-client-story-status admin-client-story-status--${story.status}`}
                      >
                        {story.status}
                      </span>
                    </td>

                    <td>
                      {story.featured ? "Yes" : "No"}
                    </td>

                    <td>
                      <div className="admin-client-stories-actions">
                        <button
                          type="button"
                          onClick={() => openEditModal(story)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(story)}
                        >
                          {story.status === "published"
                            ? "Unpublish"
                            : "Publish"}
                        </button>

                        <button
                          type="button"
                          className="admin-client-stories-delete-btn"
                          onClick={() => handleDelete(story)}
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

        <div className="admin-client-stories-workspace-footer">
          Showing {filteredStories.length} of {stories.length} stories
        </div>
      </section>

      {/* CREATE / EDIT MODAL */}

      {isModalOpen && (
        <div
          className="admin-client-stories-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            className="admin-client-stories-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-story-modal-title"
          >
            <div className="admin-client-stories-modal-header">
              <div>
                <span className="admin-client-stories-eyebrow">
                  CLIENT CHRONICLES
                </span>

                <h2 id="client-story-modal-title">
                  {editingStory ? "Edit Story" : "Create New Story"}
                </h2>

                <p>
                  Add the story details and visual styling for the shelf.
                </p>
              </div>

              <button
                type="button"
                className="admin-client-stories-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-client-stories-form-grid">
                {/* BASIC INFORMATION */}

                <div className="admin-client-stories-form-section">
                  <h3>Story Information</h3>

                  <div className="admin-client-stories-form-fields">
                    <div>
                      <label htmlFor="client-story-volume">
                        Automatic Volume Number
                      </label>

                      <div
                        id="client-story-volume"
                        className="admin-client-stories-volume"
                      >
                        {selectedVolume}
                      </div>

                      <small>
                        Automatically assigned from the selected
                        category's display order.
                      </small>
                    </div>

                    <label>
                      Client Name *
                      <input
                        name="client"
                        value={form.client}
                        onChange={handleChange}
                        placeholder="Client or company name"
                        required
                      />
                    </label>

                    <label>
                      Category *
                      <select
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        required
                        disabled={categoriesLoading}
                      >
                        <option value="">
                          {categoriesLoading
                            ? "Loading categories..."
                            : "Select a category"}
                        </option>

                        {activeCategories.map((category) => (
                          <option
                            key={category._id}
                            value={category.name}
                          >
                            {category.name} — Volume{" "}
                            {String(category.sortOrder).padStart(2, "0")}
                          </option>
                        ))}

                        {/* Preserve an existing inactive or legacy category
                            while editing. */}

                        {editingStory &&
                          form.category &&
                          !activeCategories.some(
                            (category) =>
                              category.name === form.category
                          ) && (
                            <option value={form.category}>
                              {form.category} (Inactive / Legacy)
                            </option>
                          )}
                      </select>
                    </label>

                    <label className="admin-client-stories-field-full">
                      Short Title *
                      <input
                        name="shortTitle"
                        value={form.shortTitle}
                        onChange={handleChange}
                        placeholder="A short project title"
                        required
                      />
                    </label>

                    <label className="admin-client-stories-field-full">
                      Deliverable *
                      <input
                        name="deliverable"
                        value={form.deliverable}
                        onChange={handleChange}
                        placeholder="E-commerce website, business software..."
                        required
                      />
                    </label>

                    <label className="admin-client-stories-field-full">
                      Short Snippet *
                      <textarea
                        name="snippet"
                        value={form.snippet}
                        onChange={handleChange}
                        rows={3}
                        placeholder="A short description shown on the shelf..."
                        required
                      />
                    </label>

                    <label className="admin-client-stories-field-full">
                      Full Story / Message *
                      <textarea
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        rows={5}
                        placeholder="The complete client story or feedback..."
                        required
                      />
                    </label>

                    <label>
                      Reviewer *
                      <input
                        name="reviewer"
                        value={form.reviewer}
                        onChange={handleChange}
                        placeholder="Reviewer name"
                        required
                      />
                    </label>

                    <label>
                      Credit *
                      <input
                        name="credit"
                        value={form.credit}
                        onChange={handleChange}
                        placeholder="Client / Project credit"
                        required
                      />
                    </label>

                    <label className="admin-client-stories-field-full">
                      URL Slug
                      <input
                        name="slug"
                        value={form.slug}
                        onChange={handleChange}
                        placeholder="Leave blank to generate from client name"
                      />
                      <small>
                        Used to create a unique story URL.
                      </small>
                    </label>
                  </div>
                </div>

                {/* VISUAL PALETTE */}

                <div className="admin-client-stories-form-section">
                  <h3>Book Appearance</h3>

                  <p className="admin-client-stories-form-description">
                    These values control the story book's visual palette.
                  </p>

                  <div className="admin-client-story-palette">
                    {PALETTE_FIELDS.map((field) => (
                      <label key={field.key}>
                        <span>{field.label}</span>

                        <input
                          type="text"
                          name={field.key}
                          value={form.palette[field.key]}
                          onChange={handlePaletteChange}
                          placeholder="#D6BD8B"
                          required
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* PUBLISHING SETTINGS */}

                <div className="admin-client-stories-form-section">
                  <h3>Publishing Settings</h3>

                  <div className="admin-client-stories-form-fields">
                    <label>
                      Display Order
                      <input
                        type="number"
                        name="sortOrder"
                        min="0"
                        value={form.sortOrder}
                        onChange={handleChange}
                      />
                    </label>

                    <label>
                      Publishing Status
                      <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </label>

                    <label className="admin-client-stories-checkbox">
                      <input
                        type="checkbox"
                        name="featured"
                        checked={form.featured}
                        onChange={handleChange}
                      />
                      <span>Mark as Featured</span>
                    </label>
                  </div>
                </div>
              </div>

              {error && (
                <div className="admin-client-stories-alert admin-client-stories-alert--error">
                  {error}
                </div>
              )}

              <div className="admin-client-stories-form-footer">
                <button
                  type="button"
                  className="admin-client-stories-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-client-stories-primary-btn"
                  disabled={
                    saving ||
                    categoriesLoading ||
                    !form.category ||
                    activeCategories.length === 0
                  }
                >
                  {saving
                    ? "Saving..."
                    : editingStory
                      ? "Save Changes"
                      : "Create Story"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
