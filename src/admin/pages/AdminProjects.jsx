
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAdminNotification } from "../context/AdminNotificationContext";

import "../styles/admin-projects.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  technologies: "",
  developers: [],
  githubUrl: "",
  youtubeUrl: "",
  liveUrl: "",
  thumbnail: "",
  images: "",
  featured: false,
  published: false,
};

function toCommaSeparated(value) {
  return Array.isArray(value) ? value.join(", ") : "";
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function AdminProjects() {
  const navigate = useNavigate();
  const { showNotification } = useAdminNotification();

  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // Only a 401 means the admin session is unauthenticated.
  // A 403 means the admin is logged in but lacks permission.
  const handleUnauthorized = useCallback(
    (response) => {
      if (response.status === 401) {
        navigate("/admin/login", { replace: true });
        return true;
      }

      return false;
    },
    [navigate]
  );

  const getPermissionMessage = (action) =>
    `You don't have permission to ${action} projects. Please contact a Super Admin.`;

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/projects/admin/all`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (handleUnauthorized(response)) return;

      const result = await response.json().catch(() => ({}));

      if (response.status === 403) {
        showNotification(
          getPermissionMessage("view"),
          "error"
        );
        setProjects([]);
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load projects.");
      }

      setProjects(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      showNotification(
        err.message || "Unable to connect to the server.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized, showNotification]);

  // Load active categories and team members for the project form.
  const loadFormOptions = useCallback(async () => {
    try {
      setOptionsLoading(true);
      setOptionsError("");

      const [categoriesResponse, teamResponse] = await Promise.all([
        fetch(`${API_URL}/api/categories`),
        fetch(`${API_URL}/api/team-members`),
      ]);

      const categoriesResult = await categoriesResponse.json();
      const teamResult = await teamResponse.json();

      if (!categoriesResponse.ok || !categoriesResult.success) {
        throw new Error(
          categoriesResult.message || "Unable to load categories."
        );
      }

      if (!teamResponse.ok || !teamResult.success) {
        throw new Error(
          teamResult.message || "Unable to load team members."
        );
      }

      setCategories(
        Array.isArray(categoriesResult.data) ? categoriesResult.data : []
      );

      setTeamMembers(
        Array.isArray(teamResult.data) ? teamResult.data : []
      );
    } catch (err) {
      setOptionsError(
        err.message || "Unable to load category and developer options."
      );
    } finally {
      setOptionsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
    loadFormOptions();
  }, [loadProjects, loadFormOptions]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesSearch =
        !query ||
        project.title?.toLowerCase().includes(query) ||
        project.category?.toLowerCase().includes(query) ||
        project.technologies?.some((technology) =>
          technology.toLowerCase().includes(query)
        );

      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "published" && project.published) ||
        (activeFilter === "drafts" && !project.published) ||
        (activeFilter === "featured" && project.featured);

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, activeFilter]);

  const statistics = useMemo(
    () => ({
      total: projects.length,
      published: projects.filter((project) => project.published).length,
      drafts: projects.filter((project) => !project.published).length,
      featured: projects.filter((project) => project.featured).length,
    }),
    [projects]
  );

  function openCreateForm() {
    setEditingProject(null);
    setForm({ ...EMPTY_FORM });
    setError("");
    setShowForm(true);
  }

  function openEditForm(project) {
    setEditingProject(project);

    setForm({
      title: project.title || "",
      description: project.description || "",
      category: project.category || "",
      technologies: toCommaSeparated(project.technologies),
      developers: Array.isArray(project.developers)
        ? project.developers
        : [],
      githubUrl: project.githubUrl || "",
      youtubeUrl: project.youtubeUrl || "",
      liveUrl: project.liveUrl || "",
      thumbnail: project.thumbnail || "",
      images: toCommaSeparated(project.images),
      featured: Boolean(project.featured),
      published: Boolean(project.published),
    });

    setError("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingProject(null);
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

  function handleDeveloperToggle(developerName) {
    setForm((previous) => {
      const alreadySelected = previous.developers.includes(developerName);

      return {
        ...previous,
        developers: alreadySelected
          ? previous.developers.filter((name) => name !== developerName)
          : [...previous.developers, developerName],
      };
    });
  }

  function convertToArray(value) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.category.trim()
    ) {
      setError(
        "Please complete the project title, description, and category."
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      technologies: convertToArray(form.technologies),
      developers: form.developers,
      githubUrl: form.githubUrl.trim(),
      youtubeUrl: form.youtubeUrl.trim(),
      liveUrl: form.liveUrl.trim(),
      thumbnail: form.thumbnail.trim(),
      images: convertToArray(form.images),
      featured: form.featured,
      published: form.published,
    };

    const isEditing = Boolean(editingProject);

    try {
      setSaving(true);
      setError("");

      const url = isEditing
        ? `${API_URL}/api/projects/admin/${editingProject._id}`
        : `${API_URL}/api/projects/admin/create`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (handleUnauthorized(response)) return;

      const result = await response.json().catch(() => ({}));

      if (response.status === 403) {
        showNotification(
          getPermissionMessage(isEditing ? "edit" : "create"),
          "error"
        );
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            `Unable to ${isEditing ? "update" : "create"} project.`
        );
      }

      setShowForm(false);
      setEditingProject(null);
      setForm({ ...EMPTY_FORM });

      showNotification(
        isEditing
          ? "Project updated successfully."
          : "Project created successfully.",
        "success"
      );

      await loadProjects();
    } catch (err) {
      showNotification(
        err.message || "Something went wrong. Please try again.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/api/projects/admin/${project._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (handleUnauthorized(response)) return;

      const result = await response.json().catch(() => ({}));

      if (response.status === 403) {
        showNotification(
          getPermissionMessage("delete"),
          "error"
        );
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete project.");
      }

      showNotification("Project deleted successfully.", "success");

      await loadProjects();
    } catch (err) {
      showNotification(
        err.message || "Unable to delete project.",
        "error"
      );
    }
  }

  // Keep existing project category/developer names visible when editing
  // older projects, even if those options are no longer active.
  const categoryExists = categories.some(
    (category) => category.name === form.category
  );

  const selectedDevelopersMissing = form.developers.filter(
    (developerName) =>
      !teamMembers.some((member) => member.name === developerName)
  );

  return (
    <section className="admin-projects">
      <div className="admin-projects-heading">
        <div>
          <span className="admin-projects-eyebrow">
            CONTENT MANAGEMENT / WORKSPACE
          </span>
          <h1>Projects</h1>
          <p>Manage your portfolio projects, visibility, and featured work.</p>
        </div>

        <button
          type="button"
          className="admin-projects-primary-btn"
          onClick={openCreateForm}
        >
          <span>＋</span> Add New Project
        </button>
      </div>

      {error && !showForm && (
        <div className="admin-projects-alert error" role="alert">
          {error}
          <button type="button" onClick={() => setError("")}>×</button>
        </div>
      )}

      <div className="admin-projects-stats">
        <article className="admin-project-stat">
          <span>TOTAL PROJECTS</span>
          <strong>{statistics.total.toString().padStart(2, "0")}</strong>
          <small>All portfolio entries</small>
        </article>

        <article className="admin-project-stat">
          <span>PUBLISHED</span>
          <strong>{statistics.published.toString().padStart(2, "0")}</strong>
          <small>Visible on the website</small>
        </article>

        <article className="admin-project-stat">
          <span>DRAFTS</span>
          <strong>{statistics.drafts.toString().padStart(2, "0")}</strong>
          <small>Not publicly visible</small>
        </article>

        <article className="admin-project-stat">
          <span>FEATURED</span>
          <strong>{statistics.featured.toString().padStart(2, "0")}</strong>
          <small>Highlighted projects</small>
        </article>
      </div>

      <div className="admin-projects-workspace">
        <div className="admin-projects-toolbar">
          <div>
            <span className="admin-projects-eyebrow">YOUR WORK</span>
            <h2>All Projects</h2>
          </div>

          <div className="admin-projects-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search projects..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="admin-projects-filters">
          {[
            ["all", "All Projects"],
            ["published", "Published"],
            ["drafts", "Drafts"],
            ["featured", "Featured"],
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

          <span className="admin-projects-result-count">
            {filteredProjects.length}{" "}
            {filteredProjects.length === 1 ? "PROJECT" : "PROJECTS"}
          </span>
        </div>

        {loading ? (
          <div className="admin-projects-state">
            <div className="admin-projects-loader" />
            <p>Loading your projects...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="admin-projects-state">
            <span className="admin-projects-empty-icon">◇</span>
            <h3>
              {projects.length === 0
                ? "Your workspace is ready"
                : "No projects found"}
            </h3>
            <p>
              {projects.length === 0
                ? "Create your first project to start building your portfolio."
                : "Try changing your search or selected filter."}
            </p>

            {projects.length === 0 && (
              <button
                type="button"
                className="admin-projects-primary-btn"
                onClick={openCreateForm}
              >
                ＋ Create Your First Project
              </button>
            )}
          </div>
        ) : (
          <div className="admin-projects-table-wrapper">
            <table className="admin-projects-table">
              <thead>
                <tr>
                  <th>PROJECT</th>
                  <th>CATEGORY</th>
                  <th>FEATURED</th>
                  <th>STATUS</th>
                  <th>LAST UPDATED</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project._id}>
                    <td>
                      <div className="admin-project-title-cell">
                        <div className="admin-project-thumbnail">
                          {project.thumbnail ? (
                            <img src={project.thumbnail} alt="" />
                          ) : (
                            <span>◇</span>
                          )}
                        </div>

                        <div>
                          <strong>{project.title}</strong>
                          <small>{project.slug}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="admin-project-category">
                        {project.category || "Uncategorized"}
                      </span>
                    </td>

                    <td>
                      {project.featured ? (
                        <span className="admin-project-featured">
                          ★ Featured
                        </span>
                      ) : (
                        <span className="admin-project-muted">—</span>
                      )}
                    </td>

                    <td>
                      <span
                        className={`admin-project-status ${
                          project.published ? "published" : "draft"
                        }`}
                      >
                        <i />
                        {project.published ? "Published" : "Draft"}
                      </span>
                    </td>

                    <td className="admin-project-date">
                      {formatDate(project.updatedAt || project.createdAt)}
                    </td>

                    <td>
                      <div className="admin-project-actions">
                        <button
                          type="button"
                          onClick={() => openEditForm(project)}
                          aria-label={`Edit ${project.title}`}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete"
                          onClick={() => handleDelete(project)}
                          aria-label={`Delete ${project.title}`}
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

      {showForm && (
        <div
          className="admin-project-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="admin-project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-project-form-title"
          >
            <div className="admin-project-modal-header">
              <div>
                <span className="admin-projects-eyebrow">
                  PROJECT WORKSPACE
                </span>
                <h2 id="admin-project-form-title">
                  {editingProject ? "Edit Project" : "Create New Project"}
                </h2>
                <p>
                  Add the project details that will appear in your portfolio.
                </p>
              </div>

              <button
                type="button"
                className="admin-project-modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            {error && (
              <div className="admin-projects-alert error" role="alert">
                {error}
              </div>
            )}

            {optionsError && (
              <div className="admin-projects-alert error" role="alert">
                {optionsError}
                <button
                  type="button"
                  onClick={loadFormOptions}
                  disabled={optionsLoading}
                >
                  Retry
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="admin-project-form">
              <div className="admin-project-form-grid">
                <div className="admin-project-form-field">
                  <label htmlFor="projectTitle">PROJECT TITLE *</label>
                  <input
                    id="projectTitle"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Standard Metal Company"
                    required
                  />
                </div>

                <div className="admin-project-form-field">
                  <label htmlFor="projectCategory">CATEGORY *</label>
                  <select
                    id="projectCategory"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    disabled={optionsLoading}
                  >
                    <option value="">
                      {optionsLoading
                        ? "Loading categories..."
                        : "Select a category"}
                    </option>

                    {form.category && !categoryExists && (
                      <option value={form.category}>
                        {form.category} (existing)
                      </option>
                    )}

                    {categories.map((category) => (
                      <option key={category._id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  <small>
                    Choose from your active project categories.
                  </small>
                </div>

                <div className="admin-project-form-field full">
                  <label htmlFor="projectDescription">DESCRIPTION *</label>
                  <textarea
                    id="projectDescription"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the project, its purpose, and what was developed..."
                    rows="5"
                    required
                  />
                </div>

                <div className="admin-project-form-field full">
                  <label htmlFor="projectTechnologies">
                    TECHNOLOGIES
                  </label>
                  <input
                    id="projectTechnologies"
                    name="technologies"
                    value={form.technologies}
                    onChange={handleChange}
                    placeholder="React, Node.js, MongoDB"
                  />
                  <small>Separate each technology with a comma.</small>
                </div>

                <div className="admin-project-form-field full">
                  <label>DEVELOPERS</label>

                  <details className="admin-project-developer-dropdown">
                    <summary>
                      <span>
                        {form.developers.length === 0
                          ? "Select developers"
                          : `${form.developers.length} developer${
                              form.developers.length === 1 ? "" : "s"
                            } selected`}
                      </span>
                      <span className="admin-project-dropdown-arrow">⌄</span>
                    </summary>

                    <div className="admin-project-developer-options">
                      {optionsLoading ? (
                        <p className="admin-project-dropdown-message">
                          Loading team members...
                        </p>
                      ) : teamMembers.length === 0 ? (
                        <p className="admin-project-dropdown-message">
                          No active team members found.
                        </p>
                      ) : (
                        teamMembers.map((member) => (
                          <label key={member._id}>
                            <input
                              type="checkbox"
                              checked={form.developers.includes(member.name)}
                              onChange={() =>
                                handleDeveloperToggle(member.name)
                              }
                            />
                            <span>
                              <strong>{member.name}</strong>
                              {member.role && <small>{member.role}</small>}
                            </span>
                          </label>
                        ))
                      )}

                      {selectedDevelopersMissing.map((developerName) => (
                        <label key={`existing-${developerName}`}>
                          <input
                            type="checkbox"
                            checked
                            onChange={() =>
                              handleDeveloperToggle(developerName)
                            }
                          />
                          <span>
                            <strong>{developerName}</strong>
                            <small>Existing project developer</small>
                          </span>
                        </label>
                      ))}
                    </div>
                  </details>

                  <small>
                    Select one or more active team members. Selected developer
                    names will be saved with the project.
                  </small>
                </div>

                <div className="admin-project-form-field">
                  <label htmlFor="projectGithub">GITHUB URL</label>
                  <input
                    id="projectGithub"
                    name="githubUrl"
                    type="url"
                    value={form.githubUrl}
                    onChange={handleChange}
                    placeholder="https://github.com/..."
                  />
                </div>

                <div className="admin-project-form-field">
                  <label htmlFor="projectLive">LIVE PROJECT URL</label>
                  <input
                    id="projectLive"
                    name="liveUrl"
                    type="url"
                    value={form.liveUrl}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>

                <div className="admin-project-form-field full">
                  <label htmlFor="projectYoutube">YOUTUBE URL</label>
                  <input
                    id="projectYoutube"
                    name="youtubeUrl"
                    type="url"
                    value={form.youtubeUrl}
                    onChange={handleChange}
                    placeholder="https://youtube.com/..."
                  />
                </div>

                <div className="admin-project-form-field full">
                  <label htmlFor="projectThumbnail">THUMBNAIL IMAGE URL</label>
                  <input
                    id="projectThumbnail"
                    name="thumbnail"
                    type="url"
                    value={form.thumbnail}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>

                <div className="admin-project-form-field full">
                  <label htmlFor="projectImages">ADDITIONAL IMAGE URLS</label>
                  <textarea
                    id="projectImages"
                    name="images"
                    value={form.images}
                    onChange={handleChange}
                    placeholder="https://image-one.jpg, https://image-two.jpg"
                    rows="3"
                  />
                  <small>Separate image URLs with commas.</small>
                </div>
              </div>

              <div className="admin-project-form-options">
                <label>
                  <input
                    type="checkbox"
                    name="featured"
                    checked={form.featured}
                    onChange={handleChange}
                  />
                  <span>
                    <strong>Featured Project</strong>
                    <small>Highlight this project on the website.</small>
                  </span>
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="published"
                    checked={form.published}
                    onChange={handleChange}
                  />
                  <span>
                    <strong>Publish Project</strong>
                    <small>Make this project publicly visible.</small>
                  </span>
                </label>
              </div>

              <div className="admin-project-form-footer">
                <button
                  type="button"
                  className="admin-project-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-projects-primary-btn"
                  disabled={saving || optionsLoading || Boolean(optionsError)}
                >
                  {saving
                    ? "Saving..."
                    : editingProject
                      ? "Save Changes"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

export default AdminProjects;
