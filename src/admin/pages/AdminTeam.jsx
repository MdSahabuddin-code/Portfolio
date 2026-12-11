
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAdminNotification } from "../context/AdminNotificationContext";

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
  const { showNotification } = useAdminNotification();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // ADD / EDIT MODAL
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  // VIEW PROFILE POPUP
  const [selectedMember, setSelectedMember] = useState(null);

  // ========================================
  // FETCH TEAM MEMBERS
  // ========================================

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/team-members/admin/all`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (response.status === 401) {
        navigate("/admin/login");
        return;
      }

      const result = await response.json();

      if (response.status === 403) {
        throw new Error(
          result.message || "You do not have permission to view team members."
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load team members."
        );
      }

      setMembers(result.data || []);
    } catch (err) {
      showNotification(
        err.message || "Failed to load team members.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [navigate, showNotification]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // ========================================
  // TEAM STATISTICS
  // ========================================

  const stats = useMemo(() => {
    const active = members.filter(
      (member) => member.isActive
    ).length;

    return {
      total: members.length,
      active,
      inactive: members.length - active,
    };
  }, [members]);

  // ========================================
  // SEARCH AND FILTER
  // ========================================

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

  // ========================================
  // CREATE MEMBER
  // ========================================

  const openCreateModal = () => {
    setEditingMember(null);
    setFormData({ ...EMPTY_FORM });
    setShowModal(true);
  };

  // ========================================
  // EDIT MEMBER
  // ========================================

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

    setShowModal(true);
  };

  // ========================================
  // VIEW TEAM MEMBER PROFILE
  // ========================================

  const openProfileModal = (member) => {
    setSelectedMember(member);
  };

  const closeProfileModal = () => {
    setSelectedMember(null);
  };

  const handleProfileEdit = () => {
    if (!selectedMember) return;

    const member = selectedMember;

    setSelectedMember(null);
    openEditModal(member);
  };

  // ========================================
  // CLOSE ADD / EDIT MODAL
  // ========================================

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingMember(null);
    setFormData({ ...EMPTY_FORM });
  };

  // ========================================
  // FORM INPUT
  // ========================================

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // ========================================
  // CREATE / UPDATE MEMBER
  // ========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);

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

      if (response.status === 401) {
        navigate("/admin/login");
        return;
      }

      const result = await response.json();

      if (response.status === 403) {
        throw new Error(
          result.message ||
            `You do not have permission to ${isEditing ? "edit" : "create"} team members.`
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save team member."
        );
      }

      setShowModal(false);
      setEditingMember(null);
      setFormData({ ...EMPTY_FORM });

      showNotification(
        isEditing
          ? "Team member updated successfully."
          : "Team member created successfully.",
        "success"
      );

      await fetchMembers();
    } catch (err) {
      showNotification(
        err.message || "Something went wrong.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // DELETE MEMBER
  // ========================================

  const handleDelete = async (member) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${member.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/api/team-members/admin/${member._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (response.status === 401) {
        navigate("/admin/login");
        return;
      }

      const result = await response.json();

      if (response.status === 403) {
        throw new Error(
          result.message || "You do not have permission to delete team members."
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete team member."
        );
      }

      if (selectedMember?._id === member._id) {
        closeProfileModal();
      }

      showNotification(
        "Team member deleted successfully.",
        "success"
      );

      await fetchMembers();
    } catch (err) {
      showNotification(
        err.message || "Something went wrong.",
        "error"
      );
    }
  };

  // ========================================
  // PROFILE SOCIAL LINKS
  // ========================================

  const socialLinks = selectedMember?.socialLinks || {};

  const hasSocialLinks =
    socialLinks.github ||
    socialLinks.linkedin ||
    socialLinks.website;

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="admin-team">

      {/* ========================================
          PAGE HEADER
      ======================================== */}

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

      {/* ========================================
          STATISTICS
      ======================================== */}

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

      {/* ========================================
          SEARCH AND FILTER
      ======================================== */}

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
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* ========================================
          TEAM MEMBERS TABLE
      ======================================== */}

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
                    <button
                      type="button"
                      className="admin-team-member-trigger"
                      onClick={() => openProfileModal(member)}
                      aria-label={`View ${member.name}'s profile`}
                    >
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
                    </button>
                  </td>

                  <td>{member.role}</td>

                  <td>
                    <div className="admin-team-skills">
                      {(member.skills || [])
                        .slice(0, 3)
                        .map((skill) => (
                          <span key={skill}>{skill}</span>
                        ))}

                      {member.skills?.length > 3 && (
                        <small>
                          +{member.skills.length - 3}
                        </small>
                      )}

                      {(!member.skills ||
                        member.skills.length === 0) && (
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

      {/* TABLE FOOTER */}

      <div className="admin-team-footer">
        Showing {filteredMembers.length} of {members.length} team members
      </div>

      {/* ========================================
          ADD / EDIT TEAM MEMBER MODAL
      ======================================== */}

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

            <form onSubmit={handleSubmit}>
              <div className="admin-team-form-grid">

                <div className="admin-team-form-group">
                  <label htmlFor="team-name">
                    Full Name *
                  </label>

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
                  <label htmlFor="team-role">
                    Role *
                  </label>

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
                  <label htmlFor="team-bio">
                    Biography
                  </label>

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
                  <label htmlFor="team-image">
                    Profile Image URL
                  </label>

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
                  <label htmlFor="team-github">
                    GitHub URL
                  </label>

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
                  <label htmlFor="team-linkedin">
                    LinkedIn URL
                  </label>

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
                  <label htmlFor="team-website">
                    Personal Website
                  </label>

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
                  <label htmlFor="team-order">
                    Display Order
                  </label>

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

      {/* ========================================
          TEAM MEMBER PROFILE CARD POPUP
      ======================================== */}

      {selectedMember && (
        <div
          className="admin-team-profile-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeProfileModal();
            }
          }}
        >
          <div
            className="admin-team-profile-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-profile-name"
          >

            {/* CLOSE BUTTON */}

            <button
              type="button"
              className="admin-team-profile-close"
              onClick={closeProfileModal}
              aria-label="Close profile"
            >
              ×
            </button>

            {/* PROFILE HEADER */}

            <div className="admin-team-profile-header">

              <div className="admin-team-profile-image">
                {selectedMember.image ? (
                  <img
                    src={selectedMember.image}
                    alt={selectedMember.name}
                  />
                ) : (
                  <span>
                    {selectedMember.name?.charAt(0)?.toUpperCase()}
                  </span>
                )}
              </div>

              <div className="admin-team-profile-heading">
                <span className="admin-team-eyebrow">
                  TEAM MEMBER PROFILE
                </span>

                <h2 id="team-profile-name">
                  {selectedMember.name}
                </h2>

                <p>{selectedMember.role}</p>

                <span
                  className={`admin-team-status ${
                    selectedMember.isActive ? "active" : "inactive"
                  }`}
                >
                  {selectedMember.isActive
                    ? "Active Member"
                    : "Inactive Member"}
                </span>
              </div>

            </div>

            {/* BIOGRAPHY */}

            <div className="admin-team-profile-section">
              <h3>About</h3>

              <p>
                {selectedMember.bio ||
                  "No biography has been added yet."}
              </p>
            </div>

            {/* SKILLS */}

            <div className="admin-team-profile-section">
              <h3>Skills & Expertise</h3>

              <div className="admin-team-profile-skills">
                {selectedMember.skills?.length > 0 ? (
                  selectedMember.skills.map((skill, index) => (
                    <span key={`${skill}-${index}`}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>No skills added.</p>
                )}
              </div>
            </div>

            {/* SOCIAL PROFILES */}

            <div className="admin-team-profile-section">
              <h3>Social Profiles</h3>

              <div className="admin-team-profile-socials">

                {socialLinks.github && (
                  <a
                    href={socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub <span>↗</span>
                  </a>
                )}

                {socialLinks.linkedin && (
                  <a
                    href={socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn <span>↗</span>
                  </a>
                )}

                {socialLinks.website && (
                  <a
                    href={socialLinks.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Website <span>↗</span>
                  </a>
                )}

                {!hasSocialLinks && (
                  <p>No social profiles added.</p>
                )}

              </div>
            </div>

            {/* PROFILE ACTIONS */}

            <div className="admin-team-profile-actions">
              <button
                type="button"
                className="admin-team-cancel-btn"
                onClick={closeProfileModal}
              >
                Close
              </button>

              <button
                type="button"
                className="admin-team-primary-btn"
                onClick={handleProfileEdit}
              >
                Edit Profile
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminTeam;
