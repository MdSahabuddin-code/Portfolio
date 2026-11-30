import { useCallback, useEffect, useRef, useState } from "react";

import { resolveMediaUrl } from "../services/adminApiClient";
import { getMedia, uploadMedia } from "../services/adminMediaService";

import "../styles/admin-media-picker.css";

/**
 * Reusable modal for picking an image either from the existing Media
 * Library, or by uploading a new file straight from the local machine.
 * Either path resolves to a plain media URL string handed back via
 * `onSelect`, matching how every other Admin form already stores images.
 */
function AdminMediaPicker({ open, onClose, onSelect }) {
  const [tab, setTab] = useState("library"); // "library" | "upload"
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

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
    if (open) {
      setTab("library");
      setSearch("");
      setUploadError("");
      loadMedia();
    }
  }, [open, loadMedia]);

  if (!open) return null;

  const filteredMedia = media.filter((item) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return item.name?.toLowerCase().includes(term);
  });

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setUploadError("");
      const result = await uploadMedia({ name: file.name }, file);
      onSelect(result.data?.url || "");
    } catch (err) {
      setUploadError(err.message || "Unable to upload this file.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="admin-modal-overlay admin-media-picker-overlay" onClick={onClose}>
      <div
        className="admin-modal admin-modal-small admin-media-picker"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-modal-header">
          <h3>Choose an Image</h3>
          <button type="button" className="admin-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="admin-media-picker-tabs">
          <button
            type="button"
            className={tab === "library" ? "is-active" : ""}
            onClick={() => setTab("library")}
          >
            Media Library
          </button>
          <button
            type="button"
            className={tab === "upload" ? "is-active" : ""}
            onClick={() => setTab("upload")}
          >
            Upload New
          </button>
        </div>

        {tab === "library" ? (
          <div className="admin-media-picker-body">
            <input
              type="text"
              className="admin-shared-search"
              placeholder="Search media..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {error && <div className="admin-shared-banner">{error}</div>}

            {loading ? (
              <div className="admin-shared-loading">
                <div className="admin-spinner" />
                <span>Loading media...</span>
              </div>
            ) : filteredMedia.length === 0 ? (
              <p className="admin-shared-meta-text">
                No media found. Switch to "Upload New" to add one.
              </p>
            ) : (
              <div className="admin-media-picker-grid">
                {filteredMedia.map((item) => (
                  <button
                    type="button"
                    key={item._id}
                    className="admin-media-picker-item"
                    onClick={() => onSelect(item.url)}
                    title={item.name}
                  >
                    <img
                      src={resolveMediaUrl(item.url)}
                      alt={item.alt || item.name}
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="admin-media-picker-body admin-media-picker-upload">
            <label
              className={`admin-media-picker-dropzone ${
                uploading ? "is-disabled" : ""
              }`}
            >
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M12 16V4m0 0l-4 4m4-4l4 4" />
                <path d="M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3" />
              </svg>
              <span>
                {uploading
                  ? "Uploading..."
                  : "Click to choose a file from your computer"}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                onChange={handleUpload}
                disabled={uploading}
                hidden
              />
            </label>

            {uploadError && (
              <div className="admin-shared-banner">{uploadError}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminMediaPicker;
