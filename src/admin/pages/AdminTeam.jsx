import { useCallback, useEffect, useMemo, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

import {
  getTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from "../services/adminTeamService";
import { resolveMediaUrl } from "../services/adminApiClient";
import AdminMediaPicker from "../components/AdminMediaPicker";
import AdminTeamPreviewCard from "../components/AdminTeamPreviewCard";
import AdminFounderCard from "../components/AdminFounderCard";
import { useAdminToast } from "../context/AdminToastContext";

import "../styles/admin-shared.css";
import "../styles/admin-team.css";

const STEPS = ["About", "Experience", "Contact"];

const URL_PATTERN = /^https?:\/\/[^\s]+\.[^\s]+$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_EXPERIENCE = () => ({
  title: "",
  company: "",
  duration: "",
  description: "",
});

const EMPTY_FORM = () => ({
  image: "",
  name: "",
  role: "",
  bio: "",
  focus: "",
  linkedin: "",
  github: "",
  location: "",
  email: "",
  experience: [],
});

function getInitials(name) {
  return (
    (name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

function AdminTeam() {
  const showToast = useAdminToast();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | null
  const [editingId, setEditingId] = useState(null);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(EMPTY_FORM());
  const [stepError, setStepError] = useState("");
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getTeamMembers();
      setMembers(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to load team members right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const filteredMembers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return members;
    return members.filter(
      (item) =>
        item.name?.toLowerCase().includes(term) ||
        item.role?.toLowerCase().includes(term)
    );
  }, [members, search]);

  function openAddModal() {
    setModalMode("add");
    setEditingId(null);
    setStep(1);
    setForm(EMPTY_FORM());
    setStepError("");
  }

  function openEditModal(member) {
    setModalMode("edit");
    setEditingId(member._id);
    setStep(1);
    setStepError("");
    setForm({
      image: member.image || "",
      name: member.name || "",
      role: member.role || "",
      bio: member.bio || "",
      focus: member.focus || "",
      linkedin: member.linkedin || "",
      github: member.github || "",
      location: member.location || "",
      email: member.email || "",
      experience:
        member.experience?.length > 0
          ? member.experience.map((item) => ({
              title: item.title || "",
              company: item.company || "",
              duration: item.duration || "",
              description: item.description || "",
            }))
          : [],
    });
  }

  function closeModal() {
    setModalMode(null);
    setEditingId(null);
    setStep(1);
    setForm(EMPTY_FORM());
    setStepError("");
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function addExperienceRow() {
    setForm((prev) => ({
      ...prev,
      experience: [...prev.experience, EMPTY_EXPERIENCE()],
    }));
  }

  function removeExperienceRow(index) {
    setForm((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  }

  function updateExperienceField(index, field, value) {
    setForm((prev) => ({
      ...prev,
      experience: prev.experience.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  }

  function validateStep1() {
    if (!form.name.trim()) return "Full name is required.";
    if (!form.role.trim()) return "Designation is required.";
    if (!form.bio.trim()) return "About is required.";
    if (form.linkedin.trim() && !URL_PATTERN.test(form.linkedin.trim())) {
      return "LinkedIn URL doesn't look valid.";
    }
    if (form.github.trim() && !URL_PATTERN.test(form.github.trim())) {
      return "GitHub URL doesn't look valid.";
    }
    return "";
  }

  function validateStep2() {
    const hasEmptyTitle = form.experience.some((item) => {
      const hasAnyValue =
        item.title.trim() ||
        item.company.trim() ||
        item.duration.trim() ||
        item.description.trim();
      return hasAnyValue && !item.title.trim();
    });
    if (hasEmptyTitle) {
      return "Every experience entry needs a title, or remove the empty one.";
    }
    return "";
  }

  function validateStep3() {
    if (form.email.trim() && !EMAIL_PATTERN.test(form.email.trim())) {
      return "Email doesn't look valid.";
    }
    return "";
  }

  function goNext() {
    const err = step === 1 ? validateStep1() : validateStep2();
    if (err) {
      setStepError(err);
      return;
    }
    setStepError("");
    setStep((prev) => Math.min(prev + 1, 3));
  }

  function goPrevious() {
    setStepError("");
    setStep((prev) => Math.max(prev - 1, 1));
  }

  async function handleSave() {
    const err = validateStep3();
    if (err) {
      setStepError(err);
      return;
    }

    // Fully-empty experience rows (no title at all) are stripped before save
    // rather than blocking submission, since they carry no useful data.
    const experience = form.experience
      .filter((item) => item.title.trim())
      .map((item) => ({
        title: item.title.trim(),
        company: item.company.trim(),
        duration: item.duration.trim(),
        description: item.description.trim(),
      }));

    const payload = {
      image: form.image.trim(),
      name: form.name.trim(),
      role: form.role.trim(),
      bio: form.bio.trim(),
      focus: form.focus.trim(),
      linkedin: form.linkedin.trim(),
      github: form.github.trim(),
      location: form.location.trim(),
      email: form.email.trim(),
      experience,
    };

    try {
      setSaving(true);
      setStepError("");

      if (modalMode === "edit") {
        await updateTeamMember(editingId, payload);
        showToast("Team member updated successfully.", "success");
      } else {
        await createTeamMember(payload);
        showToast("Team member added successfully.", "success");
      }

      closeModal();
      await loadMembers();
    } catch (err2) {
      setStepError(err2.message || "Unable to save this team member.");
      showToast(err2.message || "Unable to save this team member.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      setDeleting(true);
      setDeleteError("");
      await deleteTeamMember(id);
      setConfirmDeleteId(null);
      await loadMembers();
      showToast("Team member deleted.", "success");
    } catch (err) {
      setDeleteError(
        err.message || "Unable to delete this team member right now."
      );
      showToast(
        err.message || "Unable to delete this team member right now.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-shared admin-team">
      <div className="admin-shared-header">
        <div>
          <span className="admin-section-eyebrow">WORKSPACE</span>
          <h2>
            Team <span>Members</span>
          </h2>
          <p>
            Manage the founders, owners and collaborators behind S-DevWorks.
            Each member profile feeds the public "Behind S-DevWorks" section.
          </p>
        </div>

        <button
          type="button"
          className="admin-shared-add-btn"
          onClick={openAddModal}
        >
          <span>+</span> Add Team Member
        </button>
      </div>

      <div className="admin-team-public-heading">
        <div className="admin-team-public-eyebrow">
          <span className="admin-team-public-eyebrow-line" />
          <span>THE FOUNDERS &amp; OWNERS</span>
        </div>
        <h3>
          The Founders &amp; Owners
          <br />
          <em>Behind S-DevWorks.</em>
        </h3>
        <p>
          S-DevWorks is built and operated by its founders. Every project
          receives direct attention from the people responsible for the
          thinking, design, development, and delivery.
        </p>
      </div>

      <div className="admin-shared-toolbar">
        <input
          type="text"
          className="admin-shared-search"
          placeholder="Search by name or designation..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {error && <div className="admin-shared-banner">{error}</div>}
      {deleteError && <div className="admin-shared-banner">{deleteError}</div>}

      {loading ? (
        <div className="admin-shared-loading">
          <div className="admin-spinner" />
          <span>Loading team members...</span>
        </div>
      ) : filteredMembers.length === 0 ? (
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
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
            </svg>
          </div>
          <h4>No team members yet</h4>
          <p>
            Add your first founder, owner or collaborator to populate the
            public team section.
          </p>
        </div>
      ) : (
        <section className="ownership-leadership">
          <div className="ownership-leadership-container admin-founder-grid">
            {filteredMembers.map((member) => (
              <AdminFounderCard
                key={member._id}
                member={member}
                onEdit={() => openEditModal(member)}
                onDelete={() => {
                  setDeleteError("");
                  setConfirmDeleteId(member._id);
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* ADD / EDIT — 3-step "booklet" modal with a live preview panel */}
      {modalMode && (
        <div className="admin-modal-overlay" onClick={closeModal}>
          <div
            className="admin-modal admin-modal-booklet"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>
                {modalMode === "edit" ? "Edit Team Member" : "Add Team Member"}
              </h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={closeModal}
              >
                ✕
              </button>
            </div>

            <div className="admin-team-booklet-steps">
              {STEPS.map((label, index) => {
                const num = index + 1;
                return (
                  <div
                    key={label}
                    className={`admin-team-booklet-step ${
                      num === step ? "is-active" : ""
                    } ${num < step ? "is-done" : ""}`}
                  >
                    <span className="admin-team-booklet-step-dot">{num}</span>
                    <span className="admin-team-booklet-step-label">
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="admin-team-booklet-body">
              <div className="admin-team-booklet-form">
                {step === 1 && (
                  <div className="admin-modal-form">
                    <div className="admin-form-row">
                      <label>Profile Picture</label>
                      <div className="admin-team-photo-field">
                        <div
                          className="admin-team-photo-preview"
                          onClick={() => setPickerOpen(true)}
                          role="button"
                          tabIndex={0}
                        >
                          {form.image ? (
                            <img
                              src={resolveMediaUrl(form.image)}
                              alt="Selected profile"
                            />
                          ) : (
                            <span>{getInitials(form.name)}</span>
                          )}
                          <span className="admin-team-photo-overlay">
                            Change Photo
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="admin-form-row">
                      <label>Full Name</label>
                      <input
                        type="text"
                        autoFocus
                        value={form.name}
                        onChange={(event) =>
                          updateField("name", event.target.value)
                        }
                        placeholder="e.g. Jane Doe"
                        required
                      />
                    </div>

                    <div className="admin-form-row">
                      <label>Designation</label>
                      <input
                        type="text"
                        value={form.role}
                        onChange={(event) =>
                          updateField("role", event.target.value)
                        }
                        placeholder="e.g. Co-Founder & CTO"
                        required
                      />
                    </div>

                    <div className="admin-form-row">
                      <label>About</label>
                      <textarea
                        rows={4}
                        value={form.bio}
                        onChange={(event) =>
                          updateField("bio", event.target.value)
                        }
                        placeholder="A short bio about this team member..."
                        required
                      />
                    </div>

                    <div className="admin-form-row">
                      <label>Focus (optional)</label>
                      <input
                        type="text"
                        value={form.focus}
                        onChange={(event) =>
                          updateField("focus", event.target.value)
                        }
                        placeholder="e.g. Product thinking & creative development"
                      />
                    </div>

                    <div className="admin-form-row-split">
                      <div className="admin-form-row">
                        <label>LinkedIn URL</label>
                        <input
                          type="text"
                          value={form.linkedin}
                          onChange={(event) =>
                            updateField("linkedin", event.target.value)
                          }
                          placeholder="https://linkedin.com/in/..."
                        />
                      </div>
                      <div className="admin-form-row">
                        <label>GitHub URL</label>
                        <input
                          type="text"
                          value={form.github}
                          onChange={(event) =>
                            updateField("github", event.target.value)
                          }
                          placeholder="https://github.com/..."
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="admin-modal-form">
                    <div className="admin-team-experience-list">
                      {form.experience.length === 0 && (
                        <p className="admin-shared-meta-text">
                          No experience entries yet. Add one below (optional).
                        </p>
                      )}

                      {form.experience.map((item, index) => (
                        <div
                          className="admin-team-experience-entry"
                          key={index}
                        >
                          <button
                            type="button"
                            className="admin-team-experience-remove"
                            title="Remove entry"
                            onClick={() => removeExperienceRow(index)}
                          >
                            ✕
                          </button>

                          <div className="admin-form-row">
                            <label>Title</label>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(event) =>
                                updateExperienceField(
                                  index,
                                  "title",
                                  event.target.value
                                )
                              }
                              placeholder="e.g. Senior Developer"
                            />
                          </div>

                          <div className="admin-form-row-split">
                            <div className="admin-form-row">
                              <label>Company</label>
                              <input
                                type="text"
                                value={item.company}
                                onChange={(event) =>
                                  updateExperienceField(
                                    index,
                                    "company",
                                    event.target.value
                                  )
                                }
                                placeholder="e.g. S-DevWorks"
                              />
                            </div>
                            <div className="admin-form-row">
                              <label>Duration</label>
                              <input
                                type="text"
                                value={item.duration}
                                onChange={(event) =>
                                  updateExperienceField(
                                    index,
                                    "duration",
                                    event.target.value
                                  )
                                }
                                placeholder="e.g. 2021 - Present"
                              />
                            </div>
                          </div>

                          <div className="admin-form-row">
                            <label>Description</label>
                            <textarea
                              rows={2}
                              value={item.description}
                              onChange={(event) =>
                                updateExperienceField(
                                  index,
                                  "description",
                                  event.target.value
                                )
                              }
                              placeholder="What they did in this role..."
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="admin-btn-secondary admin-team-add-experience-btn"
                      onClick={addExperienceRow}
                    >
                      + Add Experience
                    </button>
                  </div>
                )}

                {step === 3 && (
                  <div className="admin-modal-form">
                    <div className="admin-form-row">
                      <label>Location</label>
                      <input
                        type="text"
                        value={form.location}
                        onChange={(event) =>
                          updateField("location", event.target.value)
                        }
                        placeholder="e.g. Kolkata, India"
                      />
                    </div>

                    <div className="admin-form-row">
                      <label>Email</label>
                      <input
                        type="text"
                        value={form.email}
                        onChange={(event) =>
                          updateField("email", event.target.value)
                        }
                        placeholder="e.g. name@example.com"
                      />
                    </div>
                  </div>
                )}

                {stepError && (
                  <div className="admin-form-error">{stepError}</div>
                )}

                <div className="admin-team-booklet-nav">
                  {step > 1 ? (
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={goPrevious}
                    >
                      <FiChevronLeft aria-hidden="true" /> Previous
                    </button>
                  ) : (
                    <span />
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      className="admin-btn-primary"
                      onClick={goNext}
                    >
                      Next <FiChevronRight aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="admin-btn-primary"
                      disabled={saving}
                      onClick={handleSave}
                    >
                      {saving
                        ? "Saving..."
                        : modalMode === "edit"
                        ? "Update Team Member"
                        : "Save Team Member"}
                    </button>
                  )}
                </div>
              </div>

              <div className="admin-team-booklet-preview">
                <AdminTeamPreviewCard form={form} />
              </div>
            </div>
          </div>
        </div>
      )}

      <AdminMediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => {
          updateField("image", url);
          setPickerOpen(false);
        }}
      />

      {/* DELETE CONFIRMATION */}
      {confirmDeleteId && (
        <div
          className="admin-modal-overlay"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            className="admin-modal admin-modal-small"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Delete this team member?</h3>
            <p className="admin-shared-meta-text">
              This permanently removes the team member from the collection
              and the public team section.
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

export default AdminTeam;
