import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { resolveMediaUrl } from "../services/adminApiClient";
import {
  getMedia,
  uploadMedia,
  updateMedia,
  deleteMedia,
} from "../services/adminMediaService";
import { useAdminToast } from "../context/AdminToastContext";

import "../styles/admin-shared.css";
import "../styles/admin-media.css";

function AdminMediaLibrary() {
  const showToast = useAdminToast();
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  const [editingItem, setEditingItem] = useState(null);
  const [editName, setEditName] = useState("");
  const [editAlt, setEditAlt] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadMedia = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getMedia();
      setMedia(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to load the media library right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const filteredMedia = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return media;
    return media.filter((item) => item.name?.toLowerCase().includes(term));
  }, [media, search]);

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setUploadError("");
      await uploadMedia({ name: file.name }, file);
      await loadMedia();
      showToast("File uploaded to the Media Library.", "success");
    } catch (err) {
      setUploadError(err.message || "Unable to upload this file.");
      showToast(err.message || "Unable to upload this file.", "error");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function openEditModal(item) {
    setEditingItem(item);
    setEditName(item.name || "");
    setEditAlt(item.alt || "");
    setFormError("");
  }

  function closeEditModal() {
    setEditingItem(null);
    setEditName("");
    setEditAlt("");
    setFormError("");
  }

  async function handleSaveEdit(event) {
    event.preventDefault();

    if (!editName.trim()) {
      setFormError("Name is required.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");
      await updateMedia(editingItem._id, {
        name: editName.trim(),
        alt: editAlt.trim(),
      });
      closeEditModal();
      await loadMedia();
      showToast("Media details updated.", "success");
    } catch (err) {
      setFormError(err.message || "Unable to update this item.");
      showToast(err.message || "Unable to update this item.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      setDeleting(true);
      setDeleteError("");
      await deleteMedia(id);
      setConfirmDeleteId(null);
      await loadMedia();
      showToast("File deleted from the Media Library.", "success");
    } catch (err) {
      setDeleteError(err.message || "Unable to delete this file right now.");
      showToast(
        err.message || "Unable to delete this file right now.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-shared admin-media">
      <div className="admin-shared-header">
        <div>
          <span className="admin-section-eyebrow">WORKSPACE</span>
          <h2>
            Media <span>Library</span>
          </h2>
          <p>
            Every image uploaded from a project is automatically synced
            here. You can also upload standalone files directly.
          </p>
        </div>

        <label
          className={`admin-shared-add-btn ${
            uploading ? "is-disabled" : ""
          }`}
        >
          <span>{uploading ? "…" : "+"}</span>{" "}
          {uploading ? "Uploading..." : "Upload File"}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            onChange={handleUpload}
            disabled={uploading}
            hidden
          />
        </label>
      </div>

      <div className="admin-shared-toolbar">
        <input
          type="text"
          className="admin-shared-search"
          placeholder="Search media..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {error && <div className="admin-shared-banner">{error}</div>}
      {uploadError && <div className="admin-shared-banner">{uploadError}</div>}
      {deleteError && <div className="admin-shared-banner">{deleteError}</div>}

      {loading ? (
        <div className="admin-shared-loading">
          <div className="admin-spinner" />
          <span>Loading media...</span>
        </div>
      ) : filteredMedia.length === 0 ? (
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
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.8" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
          <h4>No media yet</h4>
          <p>
            Upload a file here, or add an image when creating a project —
            it will appear in this library automatically.
          </p>
        </div>
      ) : (
        <section className="admin-media-grid">
          {filteredMedia.map((item) => (
            <article className="admin-media-card" key={item._id}>
              <div className="admin-media-thumb">
                <img src={resolveMediaUrl(item.url)} alt={item.alt || item.name} loading="lazy" />

                <div className="admin-media-card-actions">
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title="Edit details"
                    onClick={() => openEditModal(item)}
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn is-danger"
                    title="Delete"
                    onClick={() => {
                      setDeleteError("");
                      setConfirmDeleteId(item._id);
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="admin-media-card-body">
                <span className="admin-media-name" title={item.name}>
                  {item.name}
                </span>
              </div>
            </article>
          ))}
        </section>
      )}

      {editingItem && (
        <div className="admin-modal-overlay" onClick={closeEditModal}>
          <div
            className="admin-modal admin-modal-small"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>Edit Media</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={closeEditModal}
              >
                ✕
              </button>
            </div>

            <form className="admin-modal-form" onSubmit={handleSaveEdit}>
              <div className="admin-form-row">
                <label>Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                  required
                />
              </div>

              <div className="admin-form-row">
                <label>Alt Text</label>
                <input
                  type="text"
                  value={editAlt}
                  onChange={(event) => setEditAlt(event.target.value)}
                  placeholder="Describe this image"
                />
              </div>

              {formError && (
                <div className="admin-form-error">{formError}</div>
              )}

              <div className="admin-modal-footer">
                <span />
                <div className="admin-modal-footer-actions">
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={closeEditModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="admin-btn-primary"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save"}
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
            <h3>Delete this file?</h3>
            <p className="admin-shared-meta-text">
              This permanently removes the file from the Media Library. If
              it is currently used as a project's thumbnail, the deletion
              will be blocked.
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

export default AdminMediaLibrary;
