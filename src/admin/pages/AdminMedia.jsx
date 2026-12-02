
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

import "../styles/admin-media.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

function formatFileSize(bytes) {
  if (!bytes) return "0 B";

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));

  return `${(bytes / Math.pow(1024, index)).toFixed(
    index === 0 ? 0 : 2
  )} ${units[index]}`;
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function AdminMedia() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [uploadCategory, setUploadCategory] = useState("general");

  const [selectedMedia, setSelectedMedia] = useState(null);

  const handleSessionError = useCallback(
    (response) => {
      if (response.status === 401 || response.status === 403) {
        navigate("/admin/login", { replace: true });
        return true;
      }

      return false;
    },
    [navigate]
  );

  // ========================================
  // LOAD MEDIA
  // ========================================

  const loadMedia = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/media/admin/all`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (handleSessionError(response)) {
        throw new Error(
          "Your admin session has expired. Please sign in again."
        );
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load media."
        );
      }

      setMedia(
        Array.isArray(result.data) ? result.data : []
      );
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [handleSessionError]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  // ========================================
  // FILTER AND SEARCH
  // ========================================

  const filteredMedia = useMemo(() => {
    const query = search.trim().toLowerCase();

    return media.filter((item) => {
      const matchesSearch =
        !query ||
        item.originalName?.toLowerCase().includes(query) ||
        item.filename?.toLowerCase().includes(query);

      const matchesCategory =
        activeFilter === "all" ||
        item.category === activeFilter;

      return matchesSearch && matchesCategory;
    });
  }, [media, search, activeFilter]);

  // ========================================
  // STATISTICS
  // ========================================

  const statistics = useMemo(() => {
    const totalSize = media.reduce(
      (total, item) => total + (item.size || 0),
      0
    );

    return {
      total: media.length,
      team: media.filter((item) => item.category === "team").length,
      project: media.filter((item) => item.category === "project").length,
      general: media.filter((item) => item.category === "general").length,
      totalSize,
    };
  }, [media]);

  // ========================================
  // UPLOAD MEDIA
  // ========================================

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  async function handleUpload(event) {
    const file = event.target.files?.[0];

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(
        "Unsupported image format. Please select JPEG, PNG, WEBP, GIF or AVIF."
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image size must not exceed 10 MB.");
      return;
    }

    const formData = new FormData();

    formData.append("image", file);
    formData.append("category", uploadCategory);

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/media/upload`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      if (handleSessionError(response)) {
        throw new Error(
          "Your admin session has expired. Please sign in again."
        );
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Image upload failed."
        );
      }

      setSuccess("Image uploaded successfully.");
      await loadMedia();
    } catch (err) {
      setError(err.message || "Unable to upload image.");
    } finally {
      setUploading(false);
    }
  }

  // ========================================
  // COPY IMAGE URL
  // ========================================

  async function handleCopyUrl(url) {
    try {
      await navigator.clipboard.writeText(url);
      setSuccess("Image URL copied to clipboard.");
      setError("");
    } catch {
      setError(
        "Unable to copy the image URL. Please copy it from the preview."
      );
    }
  }

  // ========================================
  // DELETE MEDIA
  // ========================================

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${item.originalName}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(item._id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/api/media/admin/${item._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (handleSessionError(response)) {
        throw new Error(
          "Your admin session has expired. Please sign in again."
        );
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to delete image."
        );
      }

      if (selectedMedia?._id === item._id) {
        setSelectedMedia(null);
      }

      setSuccess("Image deleted successfully.");
      await loadMedia();
    } catch (err) {
      setError(err.message || "Unable to delete image.");
    } finally {
      setDeletingId(null);
    }
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <section className="admin-media">

      {/* PAGE HEADING */}

      <div className="admin-media-heading">
        <div>
          <span className="admin-media-eyebrow">
            CONTENT MANAGEMENT / WORKSPACE
          </span>

          <h1>Media Library</h1>

          <p>
            Manage your project images, team photographs and other media assets.
          </p>
        </div>

        <div className="admin-media-upload-controls">
          <select
            value={uploadCategory}
            onChange={(event) =>
              setUploadCategory(event.target.value)
            }
            disabled={uploading}
            aria-label="Upload category"
          >
            <option value="general">General Media</option>
            <option value="team">Team Image</option>
            <option value="project">Project Image</option>
          </select>

          <button
            type="button"
            className="admin-media-primary-btn"
            onClick={openFilePicker}
            disabled={uploading}
          >
            <span>＋</span>
            {uploading ? "Uploading..." : "Upload Image"}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            hidden
            onChange={handleUpload}
          />
        </div>
      </div>

      {/* ALERTS */}

      {success && (
        <div className="admin-media-alert success" role="status">
          {success}

          <button
            type="button"
            onClick={() => setSuccess("")}
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="admin-media-alert error" role="alert">
          {error}

          <button
            type="button"
            onClick={() => setError("")}
          >
            ×
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="admin-media-stats">
        <article className="admin-media-stat">
          <span>TOTAL ASSETS</span>
          <strong>{statistics.total.toString().padStart(2, "0")}</strong>
          <small>Images in your library</small>
        </article>

        <article className="admin-media-stat">
          <span>TEAM IMAGES</span>
          <strong>{statistics.team.toString().padStart(2, "0")}</strong>
          <small>Team photographs</small>
        </article>

        <article className="admin-media-stat">
          <span>PROJECT IMAGES</span>
          <strong>{statistics.project.toString().padStart(2, "0")}</strong>
          <small>Portfolio project media</small>
        </article>

        <article className="admin-media-stat">
          <span>STORAGE USED</span>
          <strong>{formatFileSize(statistics.totalSize)}</strong>
          <small>Combined image file size</small>
        </article>
      </div>

      {/* MEDIA WORKSPACE */}

      <div className="admin-media-workspace">

        <div className="admin-media-toolbar">
          <div>
            <h2>All Assets</h2>
            <p>Browse and manage your uploaded images.</p>
          </div>

          <div className="admin-media-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search by filename..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>
        </div>

        {/* FILTERS */}

        <div className="admin-media-filters">
          {[
            { label: "All Media", value: "all" },
            { label: "Team", value: "team" },
            { label: "Projects", value: "project" },
            { label: "General", value: "general" },
          ].map((filter) => (
            <button
              type="button"
              key={filter.value}
              className={
                activeFilter === filter.value ? "active" : ""
              }
              onClick={() => setActiveFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}

          <span className="admin-media-result-count">
            {filteredMedia.length} of {media.length} assets
          </span>
        </div>

        {/* GALLERY */}

        <div className="admin-media-gallery">

          {loading ? (
            <div className="admin-media-state">
              <span className="admin-media-loader" />
              <p>Loading your media library...</p>
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="admin-media-state">
              <div className="admin-media-empty-icon">▤</div>

              <h3>
                {media.length === 0
                  ? "Your media library is empty"
                  : "No matching images found"}
              </h3>

              <p>
                {media.length === 0
                  ? "Upload your first image to start building your media library."
                  : "Try another search term or category filter."}
              </p>

              {media.length === 0 && (
                <button
                  type="button"
                  className="admin-media-primary-btn"
                  onClick={openFilePicker}
                >
                  ＋ Upload Your First Image
                </button>
              )}
            </div>
          ) : (
            filteredMedia.map((item) => (
              <article
                className="admin-media-card"
                key={item._id}
              >
                <button
                  type="button"
                  className="admin-media-image"
                  onClick={() => setSelectedMedia(item)}
                  title="Preview image"
                >
                <img
                    src={item.url}
                    alt={item.originalName}
                    loading="lazy"
                    onLoad={(event) => {
                        console.log("Image loaded:", item.url);
                        console.log(
                        "Image dimensions:",
                        event.currentTarget.naturalWidth,
                        event.currentTarget.naturalHeight
                        );
                    }}
                    onError={() => {
                        console.error("Image failed to load:", item.url);
                        }}
                />

                  <span className="admin-media-preview-overlay">
                    View Image
                  </span>
                </button>

                <div className="admin-media-card-info">
                  <div className="admin-media-card-title">
                    <strong title={item.originalName}>
                      {item.originalName}
                    </strong>

                    <span className={`admin-media-category ${item.category}`}>
                      {item.category}
                    </span>
                  </div>

                  <div className="admin-media-card-meta">
                    <span>{formatFileSize(item.size)}</span>
                    <span>{formatDate(item.createdAt)}</span>
                  </div>

                  <div className="admin-media-card-actions">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item.url)}
                    >
                      Copy URL
                    </button>

                    <button
                      type="button"
                      className="delete"
                      onClick={() => handleDelete(item)}
                      disabled={deletingId === item._id}
                    >
                      {deletingId === item._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {!loading && media.length > 0 && (
          <div className="admin-media-footer">
            Showing {filteredMedia.length} of {media.length} media assets
          </div>
        )}
      </div>

      {/* IMAGE PREVIEW */}

      {selectedMedia && (
        <div
          className="admin-media-preview-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedMedia(null);
            }
          }}
        >
          <div className="admin-media-preview-modal">

            <div className="admin-media-preview-header">
              <div>
                <span>MEDIA PREVIEW</span>
                <h2>{selectedMedia.originalName}</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMedia(null)}
                aria-label="Close preview"
              >
                ×
              </button>
            </div>

            <div className="admin-media-preview-image">
              <img
                src={selectedMedia.url}
                alt={selectedMedia.originalName}
              />
            </div>

            <div className="admin-media-preview-details">
              <div>
                <span>FILE TYPE</span>
                <strong>{selectedMedia.mimeType}</strong>
              </div>

              <div>
                <span>FILE SIZE</span>
                <strong>{formatFileSize(selectedMedia.size)}</strong>
              </div>

              <div>
                <span>CATEGORY</span>
                <strong>{selectedMedia.category}</strong>
              </div>

              <div>
                <span>UPLOADED</span>
                <strong>{formatDate(selectedMedia.createdAt)}</strong>
              </div>
            </div>

            <div className="admin-media-preview-url">
              <span>IMAGE URL</span>

              <input
                type="text"
                value={selectedMedia.url}
                readOnly
                onFocus={(event) => event.target.select()}
              />
            </div>

            <div className="admin-media-preview-actions">
              <button
                type="button"
                onClick={() => handleCopyUrl(selectedMedia.url)}
              >
                Copy Image URL
              </button>

              <button
                type="button"
                className="admin-media-preview-close"
                onClick={() => setSelectedMedia(null)}
              >
                Close Preview
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}

export default AdminMedia;
