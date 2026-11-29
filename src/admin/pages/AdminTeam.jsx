
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/admin-team.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const EMPTY_FORM = {
  name: "",
  role: "",
  bio: "",
  image: "",
  skills: "",
  github: "",
  linkedin: "",
  website: "",
  isActive: true,
  displayOrder: 0,
};

function AdminTeam() {
  const navigate = useNavigate();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/team-members/admin/all`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (response.status === 401 || response.status === 403) {
        navigate("/admin/login");
        return;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load team members."
        );
      }

      setMembers(result.data || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const stats = useMemo(() => {
    const active = members.filter((member) => member.isActive).length;

    return {
      total: members.length,
      active,
      inactive: members.length - active,
    };
  }, [members]);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        member.name?.toLowerCase().includes(searchValue) ||
        member.role?.toLowerCase().includes(searchValue) ||
        member.skills?.some((skill) =>
          skill.toLowerCase().includes(searchValue)
        );

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && member.isActive) ||
        (statusFilter === "inactive" && !member.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [members, search, statusFilter]);

  const openCreateModal = () => {
    setEditingMember(null);
    setFormData({ ...EMPTY_FORM });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (member) => {
    setEditingMember(member);

    setFormData({
      name: member.name || "",
      role: member.role || "",
      bio: member.bio || "",
      image: member.image || "",
      skills: (member.skills || []).join(", "),
      github: member.socialLinks?.github || "",
      linkedin: member.socialLinks?.linkedin || "",
      website: member.socialLinks?.website || "",
      isActive: member.isActive,
      displayOrder: member.displayOrder ?? 0,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingMember(null);
    setFormData({ ...EMPTY_FORM });
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      name: formData.name.trim(),
      role: formData.role.trim(),
      bio: formData.bio.trim(),
      image: formData.image.trim(),
      skills: formData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      socialLinks: {
        github: formData.github.trim(),
        linkedin: formData.linkedin.trim(),
        website: formData.website.trim(),
      },
      isActive: formData.isActive,
      displayOrder: Number(formData.displayOrder),
    };

    try {
      const isEditing = Boolean(editingMember);

      const url = isEditing
        ? `${API_URL}/api/team-members/admin/${editingMember._id}`
        : `${API_URL}/api/team-members/admin/create`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 401 || response.status === 403) {
        navigate("/admin/login");
        return;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save team member."
        );
      }

      setSuccess(
        isEditing
          ? "Team member updated successfully."
          : "Team member created successfully."
      );

      await fetchMembers();

      setShowModal(false);
      setEditingMember(null);
      setFormData({ ...EMPTY_FORM });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${member.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/team-members/admin/${member._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (response.status === 401 || response.status === 403) {
        navigate("/admin/login");
        return;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete team member."
        );
      }

      setSuccess("Team member deleted successfully.");
      await fetchMembers();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  };

  return (
    <div className="admin-team">
      <div className="admin-team-header">
        <div>
          <span className="admin-team-eyebrow">
            TEAM MANAGEMENT
          </span>

          <h1>Team Members</h1>

          <p>
            Manage the people behind S-DevWorks and their public profiles.
          </p>
        </div>

        <button
          className="admin-team-primary-btn"
          onClick={openCreateModal}
        >
          + Add Team Member
        </button>
      </div>

      {error && !showModal && (
        <div className="admin-team-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-team-alert success">
          {success}
        </div>
      )}

      <div className="admin-team-stats">
        <div className="admin-team-stat-card">
          <span>Total Members</span>
          <strong>{stats.total}</strong>
        </div>

        <div className="admin-team-stat-card">
          <span>Active Members</span>
          <strong>{stats.active}</strong>
        </div>

        <div className="admin-team-stat-card">
          <span>Inactive Members</span>
          <strong>{stats.inactive}</strong>
        </div>
      </div>

      <div className="admin-team-toolbar">
        <div className="admin-team-search">
          <input
            type="text"
            placeholder="Search by name, role or skill..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">All Members</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          className="admin-team-refresh-btn"
          onClick={fetchMembers}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <div className="admin-team-table-wrapper">
        <table className="admin-team-table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Role</th>
              <th>Skills</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="admin-team-empty">
                  Loading team members...
                </td>
              </tr>
            ) : filteredMembers.length === 0 ? (
              <tr>
                <td colSpan="6" className="admin-team-empty">
                  No team members found.
                </td>
              </tr>
            ) : (
              filteredMembers.map((member) => (
                <tr key={member._id}>
                  <td>
                    <div className="admin-team-member-cell">
                      <div className="admin-team-avatar">
                        {member.image ? (
                          <img
                            src={member.image}
                            alt={member.name}
                          />
                        ) : (
                          <span>
                            {member.name?.charAt(0)?.toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div>
                        <strong>{member.name}</strong>
                        <small>
                          {member.socialLinks?.github
                            ? "GitHub profile added"
                            : "No GitHub profile"}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>{member.role}</td>

                  <td>
                    <div className="admin-team-skills">
                      {(member.skills || []).slice(0, 3).map((skill) => (
                        <span key={skill}>{skill}</span>
                      ))}

                      {member.skills?.length > 3 && (
                        <small>
                          +{member.skills.length - 3}
                        </small>
                      )}

                      {(!member.skills || member.skills.length === 0) && (
                        <span className="admin-team-muted">
                          No skills
                        </span>
                      )}
                    </div>
                  </td>

                  <td>{member.displayOrder}</td>

                  <td>
                    <span
                      className={`admin-team-status ${
                        member.isActive ? "active" : "inactive"
                      }`}
                    >
                      {member.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <div className="admin-team-actions">
                      <button
                        onClick={() => openEditModal(member)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete"
                        onClick={() => handleDelete(member)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="admin-team-footer">
        Showing {filteredMembers.length} of {members.length} team members
      </div>

      {showModal && (
        <div
          className="admin-team-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="admin-team-modal">
            <div className="admin-team-modal-header">
              <div>
                <span className="admin-team-eyebrow">
                  TEAM PROFILE
                </span>

                <h2>
                  {editingMember
                    ? "Edit Team Member"
                    : "Add Team Member"}
                </h2>
              </div>

              <button
                type="button"
                className="admin-team-close-btn"
                onClick={closeModal}
                disabled={saving}
              >
                ×
              </button>
            </div>

            {error && (
              <div className="admin-team-alert error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="admin-team-form-grid">
                <div className="admin-team-form-group">
                  <label htmlFor="team-name">Full Name *</label>
                  <input
                    id="team-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="admin-team-form-group">
                  <label htmlFor="team-role">Role *</label>
                  <input
                    id="team-role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    placeholder="e.g. Full Stack Developer"
                    required
                  />
                </div>

                <div className="admin-team-form-group full">
                  <label htmlFor="team-bio">Biography</label>
                  <textarea
                    id="team-bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Write a short introduction..."
                    rows="4"
                  />
                </div>

                <div className="admin-team-form-group full">
                  <label htmlFor="team-image">Profile Image URL</label>
                  <input
                    id="team-image"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="Enter image URL or path"
                  />
                </div>

                <div className="admin-team-form-group full">
                  <label htmlFor="team-skills">
                    Skills (comma separated)
                  </label>
                  <input
                    id="team-skills"
                    name="skills"
                    value={formData.skills}
                    onChange={handleChange}
                    placeholder="React, JavaScript, Node.js"
                  />
                </div>

                <div className="admin-team-form-group">
                  <label htmlFor="team-github">GitHub URL</label>
                  <input
                    id="team-github"
                    name="github"
                    type="url"
                    value={formData.github}
                    onChange={handleChange}
                    placeholder="https://github.com/username"
                  />
                </div>

                <div className="admin-team-form-group">
                  <label htmlFor="team-linkedin">LinkedIn URL</label>
                  <input
                    id="team-linkedin"
                    name="linkedin"
                    type="url"
                    value={formData.linkedin}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>

                <div className="admin-team-form-group full">
                  <label htmlFor="team-website">Personal Website</label>
                  <input
                    id="team-website"
                    name="website"
                    type="url"
                    value={formData.website}
                    onChange={handleChange}
                    placeholder="https://example.com"
                  />
                </div>

                <div className="admin-team-form-group">
                  <label htmlFor="team-order">Display Order</label>
                  <input
                    id="team-order"
                    name="displayOrder"
                    type="number"
                    min="0"
                    step="1"
                    value={formData.displayOrder}
                    onChange={handleChange}
                  />
                </div>

                <div className="admin-team-form-group admin-team-checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleChange}
                    />
                    Active profile
                  </label>
                </div>
              </div>

              <div className="admin-team-modal-actions">
                <button
                  type="button"
                  className="admin-team-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-team-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingMember
                    ? "Save Changes"
                    : "Create Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminTeam;
