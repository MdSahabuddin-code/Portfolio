import { useCallback, useEffect, useMemo, useState } from "react";
import { FaGithub } from "react-icons/fa";
import { FiExternalLink, FiPlay } from "react-icons/fi";

import { resolveMediaUrl } from "../services/adminApiClient";
import { getCategories } from "../services/adminCategoryService";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../services/adminProjectService";
import { useAdminToast } from "../context/AdminToastContext";

import "../styles/admin-shared.css";
import "../styles/admin-projects.css";

const EMPTY_FORM = {
  title: "",
  category: "",
  description: "",
  githubUrl: "",
  liveUrl: "",
  youtubeUrl: "",
  featured: false,
  published: true,
};

// Only youtube.com / youtu.be links are accepted for the project video field.
const YOUTUBE_URL_REGEX =
  /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|embed\/|shorts\/|live\/)[\w-]+|youtu\.be\/[\w-]+)(\S*)?$/i;

function isValidYouTubeUrl(value) {
  return YOUTUBE_URL_REGEX.test(value.trim());
}

function getYouTubeEmbedUrl(value) {
  if (!value || !isValidYouTubeUrl(value)) return "";
  const match = value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{6,})/i);
  return match ? `https://www.youtube.com/embed/${match[1]}` : "";
}

function AdminProjects() {
  const showToast = useAdminToast();
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | null
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [projectsResult, categoriesResult] = await Promise.all([
        getProjects(),
        getCategories(),
      ]);
      setProjects(projectsResult.data || []);
      setCategories(categoriesResult.data || []);
    } catch (err) {
      setError(err.message || "Unable to load projects right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesTerm =
        !term || project.title?.toLowerCase().includes(term);
      const matchesCategory =
        categoryFilter === "all" || project.category?._id === categoryFilter;
      return matchesTerm && matchesCategory;
    });
  }, [projects, search, categoryFilter]);

  function openAddModal() {
    setModalMode("add");
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview("");
    setFormError("");
  }

  function openEditModal(project) {
    setModalMode("edit");
    setEditingId(project._id);
    setForm({
      title: project.title || "",
      category: project.category?._id || "",
      description: project.description || "",
      githubUrl: project.githubUrl || "",
      liveUrl: project.liveUrl || "",
      youtubeUrl: project.youtubeUrl || "",
      featured: Boolean(project.featured),
      published: project.published !== false,
    });
    setImageFile(null);
    setImagePreview(resolveMediaUrl(project.thumbnail));
    setFormError("");
  }

  function closeModal() {
    setModalMode(null);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview("");
    setFormError("");
  }

  function handleField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setFormError("Project name is required.");
      return;
    }
    if (!form.category) {
      setFormError("Please select a category.");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Project description is required.");
      return;
    }
    if (modalMode === "add" && !imageFile) {
      setFormError("A project image is required.");
      return;
    }
    if (form.youtubeUrl.trim() && !isValidYouTubeUrl(form.youtubeUrl)) {
      setFormError(
        "Video link must be a valid YouTube URL (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)."
      );
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      if (modalMode === "edit") {
        await updateProject(editingId, form, imageFile);
        showToast("Project updated successfully.", "success");
      } else {
        await createProject(form, imageFile);
        showToast("Project created successfully.", "success");
      }

      closeModal();
      await loadAll();
    } catch (err) {
      setFormError(err.message || "Unable to save this project.");
      showToast(err.message || "Unable to save this project.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      setDeleting(true);
      setDeleteError("");
      await deleteProject(id);
      setConfirmDeleteId(null);
      await loadAll();
      showToast("Project deleted.", "success");
    } catch (err) {
      setDeleteError(err.message || "Unable to delete this project right now.");
      showToast(err.message || "Unable to delete this project right now.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-shared admin-projects">
      <div className="admin-shared-header">
        <div>
          <span className="admin-section-eyebrow">WORKSPACE</span>
          <h2>
            Manage <span>Projects</span>
          </h2>
          <p>
            Add, edit or remove portfolio projects. Each project belongs to
            one category and can include an optional GitHub link, live demo
            link and a YouTube video link, plus featured/published status.
          </p>
        </div>

        <button
          type="button"
          className="admin-shared-add-btn"
          onClick={openAddModal}
          disabled={categories.length === 0}
          title={
            categories.length === 0
              ? "Create a category first"
              : "Add project"
          }
        >
          <span>+</span> Add Project
        </button>
      </div>

      <div className="admin-shared-toolbar">
        <input
          type="text"
          className="admin-shared-search"
          placeholder="Search projects..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="admin-shared-filters">
          <button
            type="button"
            className={`admin-filter-pill ${
              categoryFilter === "all" ? "active" : ""
            }`}
            onClick={() => setCategoryFilter("all")}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category._id}
              type="button"
              className={`admin-filter-pill ${
                categoryFilter === category._id ? "active" : ""
              }`}
              onClick={() => setCategoryFilter(category._id)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="admin-shared-banner">{error}</div>}
      {deleteError && <div className="admin-shared-banner">{deleteError}</div>}
      {categories.length === 0 && !loading && (
        <div className="admin-shared-banner">
          You need to create at least one category before adding a project.
        </div>
      )}

      {loading ? (
        <div className="admin-shared-loading">
          <div className="admin-spinner" />
          <span>Loading projects...</span>
        </div>
      ) : filteredProjects.length === 0 ? (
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
              <rect x="3" y="4" width="18" height="14" rx="2" />
              <path d="M3 15l5-5 4 4 3-3 6 6" />
            </svg>
          </div>
          <h4>No projects yet</h4>
          <p>Add your first project to showcase it on the portfolio.</p>
        </div>
      ) : (
        <section className="admin-projects-grid">
          {filteredProjects.map((project) => (
            <article className="admin-project-card" key={project._id}>
              <div className="admin-project-thumb">
                <img
                  src={resolveMediaUrl(project.thumbnail)}
                  alt={project.title}
                  loading="lazy"
                />
                <div className="admin-project-card-actions">
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title="Edit"
                    onClick={() => openEditModal(project)}
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn is-danger"
                    title="Delete"
                    onClick={() => {
                      setDeleteError("");
                      setConfirmDeleteId(project._id);
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="admin-project-card-body">
                <div className="admin-project-card-badges">
                  <span className="admin-status-badge status-featured">
                    {project.category?.name || "Uncategorized"}
                  </span>
                  {project.featured && (
                    <span className="admin-status-badge status-featured">
                      ★ Featured
                    </span>
                  )}
                  <span
                    className={`admin-status-badge ${
                      project.published ? "status-published" : "status-draft"
                    }`}
                  >
                    {project.published ? "Published" : "Draft"}
                  </span>
                </div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>

                <div className="admin-project-links">
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noreferrer">
                      GitHub <FaGithub aria-hidden="true" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noreferrer">
                      Live <FiExternalLink aria-hidden="true" />
                    </a>
                  )}
                  {project.youtubeUrl && (
                    <a href={project.youtubeUrl} target="_blank" rel="noreferrer">
                      <FiPlay aria-hidden="true" /> Video <FiExternalLink aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {modalMode && (
        <div className="admin-modal-overlay" onClick={closeModal}>
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>{modalMode === "edit" ? "Edit Project" : "Add Project"}</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={closeModal}
              >
                ✕
              </button>
            </div>

            <form
              className="admin-modal-form"
              onSubmit={handleSave}
              encType="multipart/form-data"
            >
              <div className="admin-form-row">
                <label>Project Name</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(event) => handleField("title", event.target.value)}
                  placeholder="e.g. S-DevWorks Portfolio"
                  required
                />
              </div>

              <div className="admin-form-row">
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={(event) =>
                    handleField("category", event.target.value)
                  }
                  required
                >
                  <option value="" disabled>
                    Select a category
                  </option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-form-row">
                <label>Description</label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    handleField("description", event.target.value)
                  }
                  placeholder="What does this project do?"
                  required
                />
              </div>

              <div className="admin-form-row-split">
                <div className="admin-form-row">
                  <label>GitHub Link (optional)</label>
                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(event) =>
                      handleField("githubUrl", event.target.value)
                    }
                    placeholder="https://github.com/..."
                  />
                </div>

                <div className="admin-form-row">
                  <label>Live Link (optional)</label>
                  <input
                    type="url"
                    value={form.liveUrl}
                    onChange={(event) =>
                      handleField("liveUrl", event.target.value)
                    }
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <label>Project Image</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                  onChange={handleImageChange}
                />
                <span className="admin-form-hint">
                  JPEG, PNG, WEBP, GIF or SVG, up to 10MB. Saved into the
                  Media Library automatically.
                </span>

                {imagePreview && (
                  <img
                    className="admin-form-image-preview"
                    src={imagePreview}
                    alt="Preview"
                  />
                )}
              </div>

              <div className="admin-form-row">
                <label>Video Link (optional)</label>
                <input
                  type="url"
                  value={form.youtubeUrl}
                  onChange={(event) =>
                    handleField("youtubeUrl", event.target.value)
                  }
                  placeholder="https://www.youtube.com/watch?v=..."
                  className={
                    form.youtubeUrl.trim() && !isValidYouTubeUrl(form.youtubeUrl)
                      ? "has-error"
                      : ""
                  }
                />
                <span className="admin-form-hint">
                  Only YouTube links are accepted (youtube.com or youtu.be).
                  Saved to the project for future reference.
                </span>

                {form.youtubeUrl.trim() &&
                  (isValidYouTubeUrl(form.youtubeUrl) ? (
                    <iframe
                      className="admin-form-video-preview"
                      src={getYouTubeEmbedUrl(form.youtubeUrl)}
                      title="YouTube video preview"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <span className="admin-form-field-error">
                      This does not look like a valid YouTube link.
                    </span>
                  ))}
              </div>

              <div className="admin-switch-group">
                <label className="admin-switch-field">
                  <span className="admin-switch-field-label">
                    <strong>Featured Project</strong>
                    <small>Highlight this project on the dashboard</small>
                  </span>
                  <span className="admin-switch">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(event) =>
                        handleField("featured", event.target.checked)
                      }
                    />
                    <span className="admin-switch-track" />
                    <span className="admin-switch-thumb" />
                  </span>
                </label>

                <label className="admin-switch-field is-locked">
                  <span className="admin-switch-field-label">
                    <strong>Published</strong>
                    <small>
                      Always visible on the public portfolio — this cannot
                      be disabled. Use "Featured" to control whether it
                      appears as a featured project.
                    </small>
                  </span>
                  <span className="admin-switch">
                    <input type="checkbox" checked readOnly disabled />
                    <span className="admin-switch-track" />
                    <span className="admin-switch-thumb" />
                  </span>
                </label>
              </div>

              {formError && (
                <div className="admin-form-error">{formError}</div>
              )}

              <div className="admin-modal-footer">
                <span className="admin-shared-meta-text">
                  {modalMode === "edit"
                    ? "Leave the image empty to keep the current one."
                    : "All fields except the links and video are required."}
                </span>

                <div className="admin-modal-footer-actions">
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="admin-btn-primary"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Project"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDeleteId && (
        <div
          className="admin-modal-overlay"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            className="admin-modal admin-modal-small"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Delete this project?</h3>
            <p className="admin-shared-meta-text">
              This permanently removes the project along with its uploaded
              image and Media Library entry. This cannot be undone.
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

export default AdminProjects;
