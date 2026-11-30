import { useCallback, useEffect, useMemo, useState } from "react";

import { getCategories } from "../services/adminCategoryService";
import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../services/adminServiceService";
import NeonCard from "../components/NeonCard";
import { useAdminToast } from "../context/AdminToastContext";

import "../styles/admin-shared.css";
import "../styles/admin-services.css";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  features: [],
  actualPrice: "",
  currentPrice: "",
  published: true,
};

// Service icon rendered inside each Neon Card's orbiting glass circle.
const SERVICE_ICON = (
  <path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.3 7.2 16.9l.9-5.4L4.2 7.7l5.4-.8L12 2z" />
);

const EDIT_ICON = (
  <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
);

const DELETE_ICON = (
  <path d="M4 7h16M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2m2 0-1 13a2 2 0 01-2 2H8a2 2 0 01-2-2L5 7h14z" />
);

// Cycle through the Neon Card theme palette so every service card gets a
// distinct, consistent color from the shared 3D card system.
const CARD_THEMES = ["mint", "violet", "solar", "ocean", "prism", "void"];

// Mirrors the backend's Service model virtual: discountPercent is derived
// from actualPrice/currentPrice, never sent by the client. Used here purely
// for instant visual feedback while the admin is typing in the form.
function computeDiscountPercent(actualPrice, currentPrice) {
  const actual = Number(actualPrice);
  const current = Number(currentPrice);
  if (!actual || actual <= 0 || !Number.isFinite(current) || current >= actual) {
    return 0;
  }
  return Math.round(((actual - current) / actual) * 100);
}

function formatPrice(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return value;
  return num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function AdminServices() {
  const showToast = useAdminToast();
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [modalMode, setModalMode] = useState(null); // "add" | "edit" | null
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [featureInput, setFeatureInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [servicesResult, categoriesResult] = await Promise.all([
        getServices(),
        getCategories(),
      ]);
      setServices(servicesResult.data || []);
      setCategories(categoriesResult.data || []);
    } catch (err) {
      setError(err.message || "Unable to load services right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();
    return services.filter((service) => {
      const matchesTerm =
        !term ||
        service.title?.toLowerCase().includes(term) ||
        service.description?.toLowerCase().includes(term) ||
        service.category?.name?.toLowerCase().includes(term);
      const matchesCategory =
        categoryFilter === "all" || service.category?._id === categoryFilter;
      return matchesTerm && matchesCategory;
    });
  }, [services, search, categoryFilter]);

  function openAddModal() {
    setModalMode("add");
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFeatureInput("");
    setFormError("");
  }

  function openEditModal(service) {
    setModalMode("edit");
    setEditingId(service._id);
    setForm({
      title: service.title || "",
      description: service.description || "",
      category: service.category?._id || "",
      features: Array.isArray(service.features) ? [...service.features] : [],
      actualPrice:
        service.actualPrice !== undefined && service.actualPrice !== null
          ? String(service.actualPrice)
          : "",
      currentPrice:
        service.currentPrice !== undefined && service.currentPrice !== null
          ? String(service.currentPrice)
          : "",
      published: service.published !== false,
    });
    setFeatureInput("");
    setFormError("");
  }

  function closeModal() {
    setModalMode(null);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFeatureInput("");
    setFormError("");
  }

  function handleField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function addFeature() {
    const value = featureInput.trim();
    if (!value) return;
    if (form.features.includes(value)) {
      setFeatureInput("");
      return;
    }
    setForm((prev) => ({ ...prev, features: [...prev.features, value] }));
    setFeatureInput("");
  }

  function removeFeature(index) {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  }

  function handleFeatureKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      addFeature();
    }
  }

  const livePreviewDiscount = computeDiscountPercent(
    form.actualPrice,
    form.currentPrice
  );

  async function handleSave(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setFormError("Service title is required.");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Service description is required.");
      return;
    }
    if (!form.category) {
      setFormError("Please select a category.");
      return;
    }

    const actual = Number(form.actualPrice);
    const current = Number(form.currentPrice);

    if (form.actualPrice === "" || !Number.isFinite(actual) || actual < 0) {
      setFormError("Actual price must be a valid non-negative number.");
      return;
    }
    if (form.currentPrice === "" || !Number.isFinite(current) || current < 0) {
      setFormError("Current price must be a valid non-negative number.");
      return;
    }
    if (current > actual) {
      setFormError("Current price cannot be greater than the actual price.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      features: form.features,
      actualPrice: actual,
      currentPrice: current,
      published: form.published,
    };

    try {
      setSaving(true);
      setFormError("");

      if (modalMode === "edit") {
        await updateService(editingId, payload);
        showToast("Service updated successfully.", "success");
      } else {
        await createService(payload);
        showToast("Service created successfully.", "success");
      }

      closeModal();
      await loadAll();
    } catch (err) {
      setFormError(err.message || "Unable to save this service.");
      showToast(err.message || "Unable to save this service.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      setDeleting(true);
      setDeleteError("");
      await deleteService(id);
      setConfirmDeleteId(null);
      await loadAll();
      showToast("Service deleted.", "success");
    } catch (err) {
      setDeleteError(err.message || "Unable to delete this service right now.");
      showToast(
        err.message || "Unable to delete this service right now.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-shared admin-services">
      <div className="admin-shared-header">
        <div>
          <span className="admin-section-eyebrow">WORKSPACE</span>
          <h2>
            Manage <span>Services</span>
          </h2>
          <p>
            Create and manage the service offerings shown publicly (e.g. Web
            Development, Business &amp; Corporate Websites). Each service
            belongs to a category and can have a discounted price with
            feature highlights.
          </p>
        </div>

        <button
          type="button"
          className="admin-shared-add-btn"
          onClick={openAddModal}
          disabled={categories.length === 0}
          title={
            categories.length === 0
              ? "Create a category first"
              : "Add service"
          }
        >
          <span>+</span> Add Service
        </button>
      </div>

      <div className="admin-shared-toolbar">
        <input
          type="text"
          className="admin-shared-search"
          placeholder="Search services..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="admin-shared-filters">
          <button
            type="button"
            className={`admin-filter-pill ${
              categoryFilter === "all" ? "active" : ""
            }`}
            onClick={() => setCategoryFilter("all")}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category._id}
              type="button"
              className={`admin-filter-pill ${
                categoryFilter === category._id ? "active" : ""
              }`}
              onClick={() => setCategoryFilter(category._id)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="admin-shared-banner">{error}</div>}
      {deleteError && <div className="admin-shared-banner">{deleteError}</div>}
      {categories.length === 0 && !loading && (
        <div className="admin-shared-banner">
          You need to create at least one category before adding a service.
        </div>
      )}

      {loading ? (
        <div className="admin-shared-loading">
          <div className="admin-spinner" />
          <span>Loading services...</span>
        </div>
      ) : filteredServices.length === 0 ? (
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
              <path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.3 7.2 16.9l.9-5.4L4.2 7.7l5.4-.8L12 2z" />
            </svg>
          </div>
          <h4>No services yet</h4>
          <p>Add your first service offering to showcase it publicly.</p>
        </div>
      ) : (
        <section className="admin-neon-services">
          {filteredServices.map((service, index) => {
            const discountPercent = service.discountPercent || 0;
            return (
              <NeonCard
                key={service._id}
                theme={CARD_THEMES[index % CARD_THEMES.length]}
                icon={SERVICE_ICON}
                title={service.title}
                text={
                  <span className="admin-service-card-body">
                    <span className="admin-service-excerpt">
                      {service.description}
                    </span>
                    <span className="admin-service-price-row">
                      <span className="admin-service-price-actual">
                        ₹{formatPrice(service.actualPrice)}
                      </span>
                      <span className="admin-service-price-current">
                        ₹{formatPrice(service.currentPrice)}
                      </span>
                      {discountPercent > 0 && (
                        <span className="admin-service-discount-badge">
                          {discountPercent}% OFF
                        </span>
                      )}
                    </span>
                    {!service.published && (
                      <span className="admin-status-badge status-draft admin-service-draft-badge">
                        Draft
                      </span>
                    )}
                  </span>
                }
                rightSlot={
                  <span className="ux-tag" title="Service category">
                    {service.category?.name || "Uncategorized"}
                  </span>
                }
                actions={[
                  {
                    label: "Edit service",
                    icon: EDIT_ICON,
                    onClick: () => openEditModal(service),
                  },
                  {
                    label: "Delete service",
                    icon: DELETE_ICON,
                    danger: true,
                    onClick: () => {
                      setDeleteError("");
                      setConfirmDeleteId(service._id);
                    },
                  },
                ]}
              />
            );
          })}
        </section>
      )}

      {/* ADD / EDIT MODAL */}
      {modalMode && (
        <div className="admin-modal-overlay" onClick={closeModal}>
          <div
            className="admin-modal admin-modal-services"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-top-actions">
              <h3>{modalMode === "edit" ? "Edit Service" : "Add Service"}</h3>

              <div className="admin-modal-top-actions-buttons">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="service-form"
                  className="admin-btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>

            <form
              id="service-form"
              className="admin-modal-form"
              onSubmit={handleSave}
            >
              <div className="admin-form-row">
                <label>Service Title</label>
                <input
                  type="text"
                  autoFocus
                  value={form.title}
                  onChange={(event) => handleField("title", event.target.value)}
                  placeholder="e.g. Web Development"
                  required
                />
              </div>

              <div className="admin-form-row">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    handleField("description", event.target.value)
                  }
                  placeholder="Short description of what this service offers"
                  required
                />
              </div>

              <div className="admin-form-row">
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={(event) =>
                    handleField("category", event.target.value)
                  }
                  required
                >
                  <option value="" disabled>
                    Select a category
                  </option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-form-row">
                <label>Features</label>
                <div className="admin-feature-input-row">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(event) => setFeatureInput(event.target.value)}
                    onKeyDown={handleFeatureKeyDown}
                    placeholder="e.g. Business & Corporate Websites"
                  />
                  <button
                    type="button"
                    className="admin-btn-secondary admin-feature-add-btn"
                    onClick={addFeature}
                  >
                    + Add
                  </button>
                </div>
                {form.features.length > 0 && (
                  <div className="admin-feature-chip-list">
                    {form.features.map((feature, index) => (
                      <span className="admin-feature-chip" key={`${feature}-${index}`}>
                        {feature}
                        <button
                          type="button"
                          className="admin-feature-chip-remove"
                          aria-label={`Remove ${feature}`}
                          onClick={() => removeFeature(index)}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="admin-form-row-split">
                <div className="admin-form-row">
                  <label>Actual Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.actualPrice}
                    onChange={(event) =>
                      handleField("actualPrice", event.target.value)
                    }
                    placeholder="e.g. 15000"
                    required
                  />
                </div>
                <div className="admin-form-row">
                  <label>Current Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.currentPrice}
                    onChange={(event) =>
                      handleField("currentPrice", event.target.value)
                    }
                    placeholder="e.g. 10000"
                    required
                  />
                </div>
              </div>

              <div
                className={`admin-discount-readout ${
                  livePreviewDiscount > 0 ? "is-active" : "is-muted"
                }`}
              >
                {livePreviewDiscount > 0
                  ? `Discount: ${livePreviewDiscount}% OFF`
                  : "Discount: — (set a current price lower than the actual price)"}
              </div>

              <div className="admin-form-row">
                <label className="admin-service-published-toggle">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(event) =>
                      handleField("published", event.target.checked)
                    }
                  />
                  Published (visible on the public site)
                </label>
              </div>

              {formError && (
                <div className="admin-form-error">{formError}</div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION (asks twice, as required) */}
      {confirmDeleteId && (
        <div
          className="admin-modal-overlay"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            className="admin-modal admin-modal-small"
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Delete this service?</h3>
            <p className="admin-shared-meta-text">
              This permanently removes the service from the admin panel and
              the public site.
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

export default AdminServices;
