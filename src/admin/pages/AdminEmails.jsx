
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

import {
  getContactMessages,
  createContactMessage,
  updateContactMessage,
  deleteContactMessage,
} from "../services/adminContactService";

import "../styles/admin-emails.css";

const PAGE_LIMIT = 20;

const STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "responded", label: "Responded" },
];

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusLabel(status) {
  return STATUS_OPTIONS.find((item) => item.value === status)?.label || "New";
}

function AdminEmails() {
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [selectedMessage, setSelectedMessage] = useState(null);
  const [adminNote, setAdminNote] = useState("");

  const [showManualForm, setShowManualForm] = useState(false);
  const [manualForm, setManualForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // ========================================
  // LOAD ENQUIRIES
  // ========================================

  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getContactMessages({
        page,
        limit: PAGE_LIMIT,
      });

      setMessages(Array.isArray(result.data) ? result.data : []);
      setTotal(result.total || 0);
      setTotalPages(Math.max(result.totalPages || 1, 1));
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate("/admin/login", { replace: true });
        return;
      }

      setError(err.message || "Unable to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, [page, navigate]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // ========================================
  // SEARCH AND FILTER
  // ========================================

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLowerCase();

    return messages.filter((item) => {
      const matchesSearch =
        !query ||
        item.name?.toLowerCase().includes(query) ||
        item.email?.toLowerCase().includes(query) ||
        item.phone?.toLowerCase().includes(query) ||
        item.message?.toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === "all" ||
        (item.status || "new") === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [messages, search, activeFilter]);

  // ========================================
  // STATISTICS
  // ========================================

  const statistics = useMemo(() => {
    return {
      total,
      new: messages.filter((item) => (item.status || "new") === "new").length,
      read: messages.filter((item) => item.status === "read").length,
      responded: messages.filter((item) => item.status === "responded").length,
    };
  }, [messages, total]);

  // ========================================
  // OPEN ENQUIRY
  // ========================================

  async function openMessage(message) {
    setLoadingDetails(true);
    setError("");

    try {
      let currentMessage = message;

      if ((message.status || "new") === "new") {
        const result = await updateContactMessage(message._id, {
          status: "read",
        });

        currentMessage = result.data || {
          ...message,
          status: "read",
        };

        setMessages((previous) =>
          previous.map((item) =>
            item._id === message._id
              ? { ...item, ...currentMessage, status: "read" }
              : item
          )
        );
      }

      setSelectedMessage(currentMessage);
      setAdminNote(currentMessage.adminNote || "");
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate("/admin/login", { replace: true });
        return;
      }

      setError(err.message || "Unable to open this enquiry.");
    } finally {
      setLoadingDetails(false);
    }
  }

  // ========================================
  // UPDATE ENQUIRY STATUS
  // ========================================

  async function handleStatusChange(status) {
    if (!selectedMessage || saving) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const result = await updateContactMessage(selectedMessage._id, {
        status,
      });

      const updatedMessage = result.data || {
        ...selectedMessage,
        status,
      };

      setSelectedMessage(updatedMessage);

      setMessages((previous) =>
        previous.map((item) =>
          item._id === selectedMessage._id
            ? { ...item, ...updatedMessage, status }
            : item
        )
      );

      setSuccess(`Enquiry marked as ${getStatusLabel(status).toLowerCase()}.`);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate("/admin/login", { replace: true });
        return;
      }

      setError(err.message || "Unable to update enquiry status.");
    } finally {
      setSaving(false);
    }
  }

  // ========================================
  // SAVE PRIVATE ADMIN NOTE
  // ========================================

  async function handleSaveNote() {
    if (!selectedMessage || saving) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const result = await updateContactMessage(selectedMessage._id, {
        adminNote,
      });

      const updatedMessage = result.data || {
        ...selectedMessage,
        adminNote,
      };

      setSelectedMessage(updatedMessage);

      setMessages((previous) =>
        previous.map((item) =>
          item._id === selectedMessage._id
            ? { ...item, ...updatedMessage, adminNote }
            : item
        )
      );

      setSuccess("Private note saved successfully.");
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate("/admin/login", { replace: true });
        return;
      }

      setError(err.message || "Unable to save the private note.");
    } finally {
      setSaving(false);
    }
  }

  // ========================================
  // ADD MANUAL ENQUIRY
  // ========================================

  function handleManualFormChange(event) {
    const { name, value } = event.target;

    setManualForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleCreateManualMessage(event) {
    event.preventDefault();

    if (saving) return;

    const email = manualForm.email.trim();
    const phone = manualForm.phone.trim();

    if (!email && !phone) {
      setError("Please provide at least an email address or phone number.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await createContactMessage({
        ...manualForm,
        name: manualForm.name.trim(),
        email: email || null,
        phone: phone || null,
        message: manualForm.message.trim(),
      });

      setManualForm({
        name: "",
        email: "",
        phone: "",
        message: "",
      });

      setShowManualForm(false);

      if (page !== 1) {
        setPage(1);
      } else {
        await loadMessages();
      }

      setSuccess("Manual enquiry added successfully.");
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate("/admin/login", { replace: true });
        return;
      }

      setError(err.message || "Unable to add manual enquiry.");
    } finally {
      setSaving(false);
    }
  }

  // ========================================
  // DELETE ENQUIRY
  // ========================================

  async function handleDeleteMessage(message) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the enquiry from ${message.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await deleteContactMessage(message._id);

      if (selectedMessage?._id === message._id) {
        setSelectedMessage(null);
      }

      setSuccess("Enquiry deleted successfully.");

      if (messages.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await loadMessages();
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate("/admin/login", { replace: true });
        return;
      }

      setError(err.message || "Unable to delete enquiry.");
    } finally {
      setSaving(false);
    }
  }

  // ========================================
  // PAGINATION
  // ========================================

  function changePage(nextPage) {
    if (
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === page
    ) {
      return;
    }

    setPage(nextPage);
    setSearch("");
    setActiveFilter("all");
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <section className="admin-emails">
      <div className="admin-emails-heading">
        <div>
          <span className="admin-emails-eyebrow">
            COMMUNICATION / WORKSPACE
          </span>

          <h1>Enquiries</h1>

          <p>
            Manage, review and track customer enquiries.
          </p>
        </div>

        <div className="admin-emails-heading-actions">
          <button
            type="button"
            className="admin-emails-refresh-btn"
            onClick={loadMessages}
            disabled={loading}
          >
            ↻ {loading ? "Refreshing..." : "Refresh Inbox"}
          </button>

          <button
            type="button"
            className="admin-emails-add-btn"
            onClick={() => {
              setError("");
              setShowManualForm(true);
            }}
          >
            + Add Enquiry
          </button>
        </div>
      </div>

      {/* ALERTS */}

      {success && (
        <div className="admin-emails-alert success" role="status">
          {success}
          <button type="button" onClick={() => setSuccess("")}>
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="admin-emails-alert error" role="alert">
          {error}
          <button type="button" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="admin-emails-stats">
        <article className="admin-emails-stat">
          <span>TOTAL ENQUIRIES</span>
          <strong>{statistics.total.toString().padStart(2, "0")}</strong>
          <small>All recorded enquiries</small>
        </article>

        <article className="admin-emails-stat">
          <span>NEW</span>
          <strong>{statistics.new.toString().padStart(2, "0")}</strong>
          <small>On the current page</small>
        </article>

        <article className="admin-emails-stat">
          <span>READ</span>
          <strong>{statistics.read.toString().padStart(2, "0")}</strong>
          <small>On the current page</small>
        </article>

        <article className="admin-emails-stat">
          <span>RESPONDED</span>
          <strong>{statistics.responded.toString().padStart(2, "0")}</strong>
          <small>On the current page</small>
        </article>
      </div>

      {/* INBOX */}

      <div className="admin-emails-workspace">
        <div className="admin-emails-toolbar">
          <div>
            <span className="admin-emails-eyebrow">
              YOUR WORKSPACE
            </span>

            <h2>Inbox</h2>

            <p>
              Track which enquiries have been reviewed and answered.
            </p>
          </div>

          <div className="admin-emails-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search name, email or message..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {/* FILTERS */}

        <div className="admin-emails-filters">
          {[
            ["all", "All Enquiries"],
            ["new", "New"],
            ["read", "Read"],
            ["responded", "Responded"],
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

          <span className="admin-emails-result-count">
            {filteredMessages.length} of {messages.length} enquiries
          </span>
        </div>

        {/* TABLE */}

        {loading ? (
          <div className="admin-emails-state">
            <span className="admin-emails-loader" />
            <p>Loading your inbox...</p>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="admin-emails-state">
            <div className="admin-emails-empty-icon">✉</div>

            <h3>
              {messages.length === 0
                ? "Your inbox is empty"
                : "No matching enquiries found"}
            </h3>

            <p>
              {messages.length === 0
                ? "Website and manually added enquiries will appear here."
                : "Try another search term or status filter."}
            </p>
          </div>
        ) : (
          <div className="admin-emails-table-wrapper">
            <table className="admin-emails-table">
              <thead>
                <tr>
                  <th>SENDER</th>
                  <th>MESSAGE</th>
                  <th>SUBMITTED</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredMessages.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="admin-email-sender">
                        <div className="admin-email-avatar">
                          {item.name?.charAt(0)?.toUpperCase() || "?"}
                        </div>

                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.email || item.phone || "No contact details"}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="admin-email-message-preview">
                        {item.message}
                      </div>
                    </td>

                    <td className="admin-email-date">
                      {formatDate(item.submittedAt || item.createdAt)}
                    </td>

                    <td>
                      <span
                        className={`admin-email-status ${item.status || "new"}`}
                      >
                        <i />
                        {getStatusLabel(item.status || "new")}
                      </span>
                    </td>

                    <td>
                      <div className="admin-email-row-actions">
                        <button
                          type="button"
                          className="admin-email-view-btn"
                          onClick={() => openMessage(item)}
                          disabled={loadingDetails || saving}
                        >
                          View
                        </button>

                        <button
                          type="button"
                          className="admin-email-delete-btn"
                          onClick={() => handleDeleteMessage(item)}
                          disabled={saving}
                          aria-label={`Delete enquiry from ${item.name}`}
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

        {/* PAGINATION */}

        {!loading && total > 0 && (
          <div className="admin-emails-pagination">
            <span>
              Page {page} of {totalPages} · {total} total enquiries
            </span>

            <div>
              <button
                type="button"
                onClick={() => changePage(page - 1)}
                disabled={page <= 1}
              >
                ← Previous
              </button>

              <button
                type="button"
                onClick={() => changePage(page + 1)}
                disabled={page >= totalPages}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ENQUIRY DETAILS MODAL */}

      {selectedMessage && (
        <div
          className="admin-email-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setSelectedMessage(null);
            }
          }}
        >
          <section
            className="admin-email-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-email-modal-title"
          >
            <div className="admin-email-modal-header">
              <div>
                <span className="admin-emails-eyebrow">
                  ENQUIRY DETAILS
                </span>

                <h2 id="admin-email-modal-title">
                  {selectedMessage.name}
                </h2>

                <p>
                  Received{" "}
                  {formatDateTime(
                    selectedMessage.submittedAt ||
                    selectedMessage.createdAt
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                aria-label="Close enquiry details"
                disabled={saving}
              >
                ×
              </button>
            </div>

            <div className="admin-email-modal-details">
              <div>
                <span>EMAIL ADDRESS</span>
                <strong>{selectedMessage.email || "Not provided"}</strong>
              </div>

              <div>
                <span>PHONE NUMBER</span>
                <strong>{selectedMessage.phone || "Not provided"}</strong>
              </div>

              <div>
                <span>ENQUIRY SOURCE</span>
                <strong>
                  {selectedMessage.source === "manual"
                    ? "Manually added"
                    : "Website"}
                </strong>
              </div>

              <div>
                <span>NOTIFICATION TO ADMIN</span>
                <span
                  className={`admin-email-status ${
                    selectedMessage.emailNotificationSent ? "sent" : "failed"
                  }`}
                >
                  <i />
                  {selectedMessage.source === "manual"
                    ? "Not applicable"
                    : selectedMessage.emailNotificationSent
                      ? "Sent"
                      : "Failed"}
                </span>
              </div>
            </div>

            <div className="admin-email-modal-message">
              <span>CUSTOMER MESSAGE</span>
              <p>{selectedMessage.message}</p>
            </div>

            <div className="admin-email-management">
              <label htmlFor="admin-email-status-select">
                ENQUIRY STATUS
              </label>

              <select
                id="admin-email-status-select"
                value={selectedMessage.status || "new"}
                onChange={(event) => handleStatusChange(event.target.value)}
                disabled={saving}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <p className="admin-email-status-help">
                Mark as Responded after you have replied to the customer
                using your official S-DevWorks company email.
              </p>
            </div>

            <div className="admin-email-note">
              <label htmlFor="admin-email-note">
                PRIVATE ADMIN NOTE
              </label>

              <textarea
                id="admin-email-note"
                rows="4"
                maxLength="2000"
                placeholder="Add an internal note about this enquiry..."
                value={adminNote}
                onChange={(event) => setAdminNote(event.target.value)}
                disabled={saving}
              />

              <div className="admin-email-note-footer">
                <small>{adminNote.length}/2000 characters</small>

                <button
                  type="button"
                  className="admin-email-save-note-btn"
                  onClick={handleSaveNote}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Note"}
                </button>
              </div>
            </div>

            <div className="admin-email-modal-footer">
              <button
                type="button"
                className="admin-email-close-btn"
                onClick={() => setSelectedMessage(null)}
                disabled={saving}
              >
                Close
              </button>

              <button
                type="button"
                className="admin-email-delete-btn"
                onClick={() => handleDeleteMessage(selectedMessage)}
                disabled={saving}
              >
                Delete Enquiry
              </button>
            </div>
          </section>
        </div>
      )}

      {/* MANUAL ENQUIRY MODAL */}

      {showManualForm && (
        <div
          className="admin-email-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowManualForm(false);
            }
          }}
        >
          <section
            className="admin-email-modal admin-email-manual-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-email-manual-title"
          >
            <div className="admin-email-modal-header">
              <div>
                <span className="admin-emails-eyebrow">
                  WORKSPACE / NEW RECORD
                </span>

                <h2 id="admin-email-manual-title">
                  Add Enquiry
                </h2>

                <p>
                  Record an enquiry received outside the website.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowManualForm(false)}
                aria-label="Close manual enquiry form"
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateManualMessage}>
              <div className="admin-email-manual-fields">
                <label>
                  CUSTOMER NAME
                  <input
                    type="text"
                    name="name"
                    value={manualForm.name}
                    onChange={handleManualFormChange}
                    placeholder="Enter customer name"
                    maxLength="100"
                    required
                  />
                </label>

                <label>
                  EMAIL ADDRESS (OPTIONAL)
                  <input
                    type="email"
                    name="email"
                    value={manualForm.email}
                    onChange={handleManualFormChange}
                    placeholder="customer@example.com"
                    maxLength="254"
                  />
                </label>

                <label>
                  PHONE NUMBER (OPTIONAL)
                  <input
                    type="tel"
                    name="phone"
                    value={manualForm.phone}
                    onChange={handleManualFormChange}
                    placeholder="Enter phone number"
                    maxLength="20"
                  />
                </label>

                <p className="admin-email-status-help">
                  Provide at least one contact method: email address or phone number.
                </p>

                <label>
                  ENQUIRY MESSAGE
                  <textarea
                    name="message"
                    value={manualForm.message}
                    onChange={handleManualFormChange}
                    placeholder="Enter the customer's enquiry..."
                    rows="5"
                    maxLength="1000"
                    required
                  />
                </label>
              </div>

              <div className="admin-email-modal-footer">
                <button
                  type="button"
                  className="admin-email-close-btn"
                  onClick={() => setShowManualForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-email-save-note-btn"
                  disabled={saving}
                >
                  {saving ? "Adding..." : "Add Enquiry"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

export default AdminEmails;
