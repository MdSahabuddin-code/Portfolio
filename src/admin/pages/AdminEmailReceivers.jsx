import { useCallback, useEffect, useState } from "react";

import {
  getReceivers,
  addReceiver,
  updateReceiver,
  deleteReceiver,
} from "../services/adminEmailReceiverService";

import "../styles/admin-shared.css";
import "../styles/admin-emails.css";

function trim(value) {
  return typeof value === "string" ? value.trim() : value;
}

function AdminEmailReceivers() {
  const [receivers, setReceivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | null
  const [editingId, setEditingId] = useState(null);
  const [email, setEmail] = useState("");
  const [label, setLabel] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadReceivers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getReceivers();
      setReceivers(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to load receiver emails right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReceivers();
  }, [loadReceivers]);

  function openAddModal() {
    setModalMode("add");
    setEditingId(null);
    setEmail("");
    setLabel("");
    setFormError("");
  }

  function openEditModal(receiver) {
    setModalMode("edit");
    setEditingId(receiver._id);
    setEmail(receiver.email || "");
    setLabel(receiver.label || "");
    setFormError("");
  }

  function closeModal() {
    setModalMode(null);
    setEditingId(null);
    setEmail("");
    setLabel("");
    setFormError("");
  }

  async function handleSave(event) {
    event.preventDefault();

    const cleanEmail = trim(email);
    if (!cleanEmail) {
      setFormError("Receiver email is required.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      if (modalMode === "edit") {
        await updateReceiver(editingId, { email: cleanEmail, label: trim(label) });
      } else {
        await addReceiver({ email: cleanEmail, label: trim(label) });
      }

      closeModal();
      setSuccess("Receiver list updated.");
      await loadReceivers();
    } catch (err) {
      setFormError(err.message || "Unable to save this receiver.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(receiver) {
    try {
      setError("");
      await updateReceiver(receiver._id, { active: !receiver.active });
      await loadReceivers();
    } catch (err) {
      setError(err.message || "Unable to update this receiver right now.");
    }
  }

  async function handleDelete(id) {
    try {
      setDeleting(true);
      setDeleteError("");
      await deleteReceiver(id);
      setConfirmDeleteId(null);
      setSuccess("Receiver removed.");
      await loadReceivers();
    } catch (err) {
      setDeleteError(err.message || "Unable to delete this receiver right now.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-shared admin-emails">
      <div className="admin-shared-header">
        <div>
          <span className="admin-section-eyebrow">EMAILS</span>
          <h2>
            Receiver <span>Email</span>
          </h2>
          <p>
            Every inbox listed here gets notified whenever someone submits
            the Contact Us form. Add as many receivers as you need — the
            server always sends to whichever addresses are active right now.
          </p>
        </div>

        <button type="button" className="admin-shared-add-btn" onClick={openAddModal}>
          <span>+</span> Add New Receiver
        </button>
      </div>

      {error && <div className="admin-shared-banner">{error}</div>}
      {success && <div className="admin-shared-banner is-success">{success}</div>}
      {deleteError && <div className="admin-shared-banner">{deleteError}</div>}

      {loading ? (
        <div className="admin-shared-loading">
          <div className="admin-spinner" />
          <span>Loading receivers...</span>
        </div>
      ) : receivers.length === 0 ? (
        <div className="admin-shared-empty">
          <div className="admin-shared-empty-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 5h16v14H4z" />
              <path d="M4 6l8 7 8-7" />
            </svg>
          </div>
          <h4>No receivers yet</h4>
          <p>Add the first inbox that should be notified of new contact submissions.</p>
        </div>
      ) : (
        <ul className="admin-receiver-list">
          {receivers.map((receiver) => (
            <li className="admin-receiver-row" key={receiver._id}>
              <div className="admin-receiver-info">
                <span className="admin-receiver-icon">✉</span>
                <div>
                  <span className="admin-receiver-email">{receiver.email}</span>
                  {receiver.label && (
                    <span className="admin-receiver-label">{receiver.label}</span>
                  )}
                </div>
              </div>

              <div className="admin-receiver-actions">
                <span
                  className={`admin-status-badge ${
                    receiver.active ? "status-published" : "status-draft"
                  }`}
                  onClick={() => handleToggleActive(receiver)}
                  role="button"
                  tabIndex={0}
                  title="Click to toggle active/inactive"
                >
                  {receiver.active ? "Active" : "Inactive"}
                </span>

                <button
                  type="button"
                  className="admin-icon-btn"
                  title="Edit"
                  onClick={() => openEditModal(receiver)}
                >
                  ✎
                </button>
                <button
                  type="button"
                  className="admin-icon-btn is-danger"
                  title="Delete"
                  onClick={() => {
                    setDeleteError("");
                    setConfirmDeleteId(receiver._id);
                  }}
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* ADD / EDIT MODAL */}
      {modalMode && (
        <div className="admin-modal-overlay" onClick={closeModal}>
          <div className="admin-modal admin-modal-small" onClick={(event) => event.stopPropagation()}>
            <div className="admin-modal-top-actions">
              <h3>{modalMode === "edit" ? "Edit Receiver" : "Add New Receiver"}</h3>

              <div className="admin-modal-top-actions-buttons">
                <button type="button" className="admin-btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" form="receiver-form" className="admin-btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>

            <form id="receiver-form" className="admin-modal-form" onSubmit={handleSave}>
              <div className="admin-form-row">
                <label>Email Address</label>
                <input
                  type="email"
                  autoFocus
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  onBlur={(event) => setEmail(trim(event.target.value))}
                  placeholder="teammate@example.com"
                  required
                />
              </div>

              <div className="admin-form-row">
                <label>Label (optional)</label>
                <input
                  type="text"
                  value={label}
                  onChange={(event) => setLabel(event.target.value)}
                  onBlur={(event) => setLabel(trim(event.target.value))}
                  placeholder="e.g. Founder"
                />
              </div>

              {formError && <div className="admin-form-error">{formError}</div>}
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION (double-confirm) */}
      {confirmDeleteId && (
        <div className="admin-modal-overlay" onClick={() => setConfirmDeleteId(null)}>
          <div className="admin-modal admin-modal-small" onClick={(event) => event.stopPropagation()}>
            <h3>Remove this receiver?</h3>
            <p className="admin-shared-meta-text">
              This address will stop receiving contact form notifications
              immediately. You can always add it back later.
            </p>

            <div className="admin-modal-footer-actions">
              <button type="button" className="admin-btn-secondary" onClick={() => setConfirmDeleteId(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn-danger"
                disabled={deleting}
                onClick={() => handleDelete(confirmDeleteId)}
              >
                {deleting ? "Removing..." : "Yes, Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminEmailReceivers;
