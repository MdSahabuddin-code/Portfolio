import { useCallback, useEffect, useMemo, useState } from "react";

import {
  getContactMessages,
  createContactMessage,
  updateContactMessage,
  deleteContactMessage,
} from "../services/adminContactService";
import NeonCard from "../components/NeonCard";

import "../styles/admin-contactus.css";

const GENERIC_ICONS = [
  <path key="a" d="M12 2a10 10 0 100 20 10 10 0 000-20z" />,
  <path key="b" d="M6 6h12v12H6z" />,
  <path key="c" d="M12 5l7 14H5z" />,
];

const DECORATIVE_STAT_ACTIONS = GENERIC_ICONS.map((path, index) => ({
  label: `decoration-${index}`,
  icon: path,
}));

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "responded", label: "Responded" },
];

const EMPTY_FORM = { name: "", email: "", phone: "", message: "", adminNote: "" };

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";
}

function AdminContactUs() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [activeMessage, setActiveMessage] = useState(null); // view/edit modal
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_FORM);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getContactMessages({ page: 1, limit: 100 });
      setMessages(result.data || []);
    } catch (err) {
      setError(
        err.message || "Unable to load contact submissions right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const filteredMessages = useMemo(() => {
    const term = search.trim().toLowerCase();

    return messages.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      if (!matchesStatus) return false;
      if (!term) return true;

      return (
        item.name?.toLowerCase().includes(term) ||
        item.email?.toLowerCase().includes(term) ||
        item.message?.toLowerCase().includes(term) ||
        item.phone?.toLowerCase().includes(term) ||
        item.fullPhone?.toLowerCase().includes(term)
      );
    });
  }, [messages, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: messages.length,
      new: messages.filter((m) => m.status === "new").length,
      read: messages.filter((m) => m.status === "read").length,
      responded: messages.filter((m) => m.status === "responded").length,
    };
  }, [messages]);

  async function handleOpenMessage(message) {
    setActiveMessage(message);
    setEditForm({
      name: message.name || "",
      email: message.email || "",
      phone: message.phone || "",
      message: message.message || "",
      adminNote: message.adminNote || "",
    });

    // Mark unread messages as read the moment an admin opens them.
    if (message.status === "new") {
      try {
        const result = await updateContactMessage(message._id, {
          status: "read",
        });
        setMessages((prev) =>
          prev.map((m) => (m._id === message._id ? result.data : m))
        );
        setActiveMessage(result.data);
      } catch {
        // Non-fatal — the admin can still view the message.
      }
    }
  }

  function closeModal() {
    setActiveMessage(null);
    setFormError("");
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    if (!activeMessage) return;

    try {
      setSavingId(activeMessage._id);
      setFormError("");

      const result = await updateContactMessage(activeMessage._id, editForm);
      setMessages((prev) =>
        prev.map((m) => (m._id === activeMessage._id ? result.data : m))
      );
      setActiveMessage(result.data);
    } catch (err) {
      setFormError(err.message || "Could not save changes.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleStatusChange(message, status) {
    try {
      const result = await updateContactMessage(message._id, { status });
      setMessages((prev) =>
        prev.map((m) => (m._id === message._id ? result.data : m))
      );
      if (activeMessage?._id === message._id) {
        setActiveMessage(result.data);
      }
    } catch (err) {
      setError(err.message || "Could not update status.");
    }
  }

  async function handleDelete(id) {
    try {
      setDeletingId(id);
      await deleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => m._id !== id));
      if (activeMessage?._id === id) setActiveMessage(null);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err.message || "Could not delete this entry.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleCreate(event) {
    event.preventDefault();

    try {
      setCreating(true);
      setFormError("");

      const result = await createContactMessage(createForm);
      setMessages((prev) => [result.data, ...prev]);
      setShowCreateModal(false);
      setCreateForm(EMPTY_FORM);
    } catch (err) {
      setFormError(err.message || "Could not create this contact entry.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="admin-contactus">
      {/* HEADER */}
      <section className="admin-contactus-header">
        <div>
          <span className="admin-section-eyebrow">WEBSITE COMMUNICATION</span>
          <h2>
            Contact <span>Us</span>
          </h2>
          <p>
            Every enquiry submitted through your website's contact form,
            pulled directly from the database — plus anything you log here
            manually.
          </p>
        </div>

        <button
          type="button"
          className="admin-contactus-add-btn"
          onClick={() => {
            setCreateForm(EMPTY_FORM);
            setFormError("");
            setShowCreateModal(true);
          }}
        >
          <span>+</span> Add Contact
        </button>
      </section>

      {/* STAT STRIP — 3D NEON CARDS (same system as the Dashboard) */}
      <section className="admin-contactus-stats admin-neon-stats">
        <NeonCard
          theme="prism"
          icon={<path d="M3 5h18v14H3zM3 5l9 7 9-7" />}
          value={String(counts.total).padStart(2, "0")}
          title="Total Enquiries"
          text="All messages received"
          actions={DECORATIVE_STAT_ACTIONS}
        />
        <NeonCard
          theme="solar"
          icon={<path d="M12 2a6 6 0 00-6 6v4l-2 4h16l-2-4v-4a6 6 0 00-6-6zM9 20a3 3 0 006 0" />}
          value={String(counts.new).padStart(2, "0")}
          title="New"
          text="Awaiting a first look"
          actions={DECORATIVE_STAT_ACTIONS}
        />
        <NeonCard
          theme="ocean"
          icon={<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7zM12 15a3 3 0 100-6 3 3 0 000 6z" />}
          value={String(counts.read).padStart(2, "0")}
          title="Read"
          text="Opened by the team"
          actions={DECORATIVE_STAT_ACTIONS}
        />
        <NeonCard
          theme="mint"
          icon={<path d="M20 6L9 17l-5-5" />}
          value={String(counts.responded).padStart(2, "0")}
          title="Responded"
          text="Closed the loop"
          actions={DECORATIVE_STAT_ACTIONS}
        />
      </section>

      {/* TOOLBAR */}
      <section className="admin-contactus-toolbar">
        <input
          type="text"
          placeholder="Search by name, email, phone or message..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="admin-contactus-search"
        />

        <div className="admin-contactus-filters">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={`admin-filter-pill ${
                statusFilter === filter.value ? "active" : ""
              }`}
              onClick={() => setStatusFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </section>

      {error && <div className="admin-contactus-banner">{error}</div>}

      {/* CONTENT */}
      {loading ? (
        <div className="admin-contactus-loading">
          <div className="admin-spinner" />
          <p>Loading contact submissions...</p>
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="admin-contactus-empty">
          <div className="admin-contactus-empty-icon" aria-hidden="true">
            <svg
              width="46"
              height="46"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <path d="M21 8l-9 6-9-6" />
              <rect x="3" y="5" width="18" height="14" rx="2.2" />
            </svg>
          </div>

          <h4>
            {messages.length === 0
              ? "No contact made till now"
              : "No submissions match your search"}
          </h4>

          <p>
            {messages.length === 0
              ? "As soon as a visitor submits your website's contact form, their details will appear here automatically."
              : "Try adjusting your search term or status filter."}
          </p>

          {messages.length === 0 && (
            <button
              type="button"
              className="admin-contactus-add-btn is-ghost"
              onClick={() => {
                setCreateForm(EMPTY_FORM);
                setFormError("");
                setShowCreateModal(true);
              }}
            >
              <span>+</span> Log a contact manually
            </button>
          )}
        </div>
      ) : (
        <section className="admin-contactus-list">
          {filteredMessages.map((item) => (
            <article className="admin-contact-card" key={item._id}>
              <div
                className="admin-contact-card-main"
                onClick={() => handleOpenMessage(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleOpenMessage(item);
                }}
              >
                <div className="admin-contact-avatar">{initials(item.name)}</div>

                <div className="admin-contact-info">
                  <div className="admin-contact-top-row">
                    <strong>{item.name}</strong>
                    <span
                      className={`admin-status-badge status-${item.status}`}
                    >
                      {item.status}
                    </span>
                    {item.source === "manual" && (
                      <span className="admin-source-badge">Manual</span>
                    )}
                    {item.source !== "manual" && (
                      <span
                        className={`admin-email-badge ${
                          item.emailNotificationSent ? "is-sent" : "is-failed"
                        }`}
                        title={
                          item.emailNotificationSent
                            ? `Notified: ${(item.emailDeliveredTo || []).join(", ")}`
                            : item.emailFailureReason || "Notification not sent"
                        }
                      >
                        {item.emailNotificationSent ? "✉ Sent" : "✉ Not Sent"}
                      </span>
                    )}
                  </div>

                  <span className="admin-contact-email">{item.email}</span>
                  {(item.fullPhone || item.phone) && (
                    <span className="admin-contact-phone">
                      {item.fullPhone || (item.countryCode && item.phone ? `${item.countryCode} ${item.phone}` : item.phone)}
                    </span>
                  )}

                  <p className="admin-contact-message">{item.message}</p>
                </div>

                <div className="admin-contact-meta">
                  <span>{formatDate(item.submittedAt || item.createdAt)}</span>
                </div>
              </div>

              <div className="admin-contact-actions">
                <button
                  type="button"
                  className="admin-icon-btn"
                  title="View / Edit"
                  onClick={() => handleOpenMessage(item)}
                >
                  ✎
                </button>

                {item.status !== "responded" && (
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title="Mark as responded"
                    onClick={() => handleStatusChange(item, "responded")}
                  >
                    ✓
                  </button>
                )}

                <button
                  type="button"
                  className="admin-icon-btn is-danger"
                  title="Delete"
                  onClick={() => setConfirmDeleteId(item._id)}
                >
                  ✕
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* VIEW / EDIT MODAL */}
      {activeMessage && (
        <div className="admin-modal-overlay" onClick={closeModal}>
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>Contact Details</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={closeModal}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="admin-modal-form">
              {activeMessage.source !== "manual" && (
                <div className="admin-email-status-panel">
                  <div className="admin-email-status-row">
                    <span className="admin-email-status-label">
                      Email Notification
                    </span>
                    <span
                      className={`admin-email-badge ${
                        activeMessage.emailNotificationSent
                          ? "is-sent"
                          : "is-failed"
                      }`}
                    >
                      {activeMessage.emailNotificationSent
                        ? "✉ Sent"
                        : "✉ Not Sent"}
                    </span>
                  </div>

                  <div className="admin-email-receivers">
                    <span>Receivers:</span>
                    <div className="admin-email-receiver-chips">
                      {(activeMessage.emailReceivers || []).length === 0 && (
                        <span className="admin-contact-meta-text">
                          No receivers configured.
                        </span>
                      )}
                      {(activeMessage.emailReceivers || []).map((receiver) => {
                        const delivered = (
                          activeMessage.emailDeliveredTo || []
                        ).includes(receiver);
                        return (
                          <span
                            key={receiver}
                            className={`admin-receiver-chip ${
                              delivered ? "is-delivered" : "is-failed"
                            }`}
                          >
                            {delivered ? "✓" : "✕"} {receiver}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {!activeMessage.emailNotificationSent &&
                    activeMessage.emailFailureReason && (
                      <div className="admin-form-error">
                        Reason: {activeMessage.emailFailureReason}
                      </div>
                    )}
                </div>
              )}

              <div className="admin-form-row">
                <label>Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(event) =>
                    setEditForm({ ...editForm, name: event.target.value })
                  }
                  required
                />
              </div>

              <div className="admin-form-row-split">
                <div className="admin-form-row">
                  <label>Email</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(event) =>
                      setEditForm({ ...editForm, email: event.target.value })
                    }
                    required
                  />
                </div>

                <div className="admin-form-row">
                  <label>Phone</label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(event) =>
                      setEditForm({ ...editForm, phone: event.target.value })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <label>Message</label>
                <textarea
                  rows={4}
                  value={editForm.message}
                  onChange={(event) =>
                    setEditForm({ ...editForm, message: event.target.value })
                  }
                  required
                />
              </div>

              <div className="admin-form-row">
                <label>Admin Note</label>
                <textarea
                  rows={2}
                  placeholder="Internal note (not visible to the visitor)..."
                  value={editForm.adminNote}
                  onChange={(event) =>
                    setEditForm({ ...editForm, adminNote: event.target.value })
                  }
                />
              </div>

              <div className="admin-form-row">
                <label>Status</label>
                <div className="admin-status-buttons">
                  {["new", "read", "responded"].map((status) => (
                    <button
                      type="button"
                      key={status}
                      className={`admin-filter-pill ${
                        activeMessage.status === status ? "active" : ""
                      }`}
                      onClick={() => handleStatusChange(activeMessage, status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <div className="admin-form-error">{formError}</div>
              )}

              <div className="admin-modal-footer">
                <span className="admin-contact-meta-text">
                  Submitted {formatDate(activeMessage.submittedAt)}
                </span>

                <div className="admin-modal-footer-actions">
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() => setConfirmDeleteId(activeMessage._id)}
                  >
                    Delete
                  </button>

                  <button
                    type="submit"
                    className="admin-btn-primary"
                    disabled={savingId === activeMessage._id}
                  >
                    {savingId === activeMessage._id ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div
          className="admin-modal-overlay"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>Log a Contact</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowCreateModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="admin-modal-form">
              <div className="admin-form-row">
                <label>Name</label>
                <input
                  type="text"
                  value={createForm.name}
                  onChange={(event) =>
                    setCreateForm({ ...createForm, name: event.target.value })
                  }
                  required
                />
              </div>

              <div className="admin-form-row-split">
                <div className="admin-form-row">
                  <label>Email</label>
                  <input
                    type="email"
                    value={createForm.email}
                    onChange={(event) =>
                      setCreateForm({ ...createForm, email: event.target.value })
                    }
                    required
                  />
                </div>

                <div className="admin-form-row">
                  <label>Phone</label>
                  <input
                    type="text"
                    value={createForm.phone}
                    onChange={(event) =>
                      setCreateForm({ ...createForm, phone: event.target.value })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <label>Message</label>
                <textarea
                  rows={4}
                  value={createForm.message}
                  onChange={(event) =>
                    setCreateForm({ ...createForm, message: event.target.value })
                  }
                  required
                />
              </div>

              {formError && (
                <div className="admin-form-error">{formError}</div>
              )}

              <div className="admin-modal-footer">
                <span className="admin-contact-meta-text">
                  Logged manually by you
                </span>

                <div className="admin-modal-footer-actions">
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="admin-btn-primary"
                    disabled={creating}
                  >
                    {creating ? "Saving..." : "Add Contact"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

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
            <h3>Delete this entry?</h3>
            <p className="admin-contact-meta-text">
              This permanently removes the contact submission. This action
              cannot be undone.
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
                disabled={deletingId === confirmDeleteId}
                onClick={() => handleDelete(confirmDeleteId)}
              >
                {deletingId === confirmDeleteId ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminContactUs;
