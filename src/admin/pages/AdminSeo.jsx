
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAdminNotification } from "../context/AdminNotificationContext";

import "../styles/admin-seo.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

const EMPTY_FORM = {
  siteTitle: "",
  titleSeparator: "|",
  metaDescription: "",
  siteUrl: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  defaultKeywords: "",
  robotsIndex: true,
  robotsFollow: true,
  googleSiteVerification: "",
};

function AdminSEO() {
  const navigate = useNavigate();
  const { showNotification } = useAdminNotification();

  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleUnauthorized = useCallback(
    (response) => {
      if (response.status === 401) {
        navigate("/admin/login", { replace: true });
        return true;
      }

      return false;
    },
    [navigate]
  );

  const loadSEO = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/seo`, {
        method: "GET",
        credentials: "include",
      });

      if (handleUnauthorized(response)) return;

      const result = await response.json().catch(() => ({}));

      if (response.status === 403) {
        showNotification(
          "You don't have permission to view SEO settings. Please contact a Super Admin.",
          "error"
        );
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load SEO settings.");
      }

      const data = result.data || {};

      setForm({
        ...EMPTY_FORM,
        siteTitle: data.siteTitle || "",
        titleSeparator: data.titleSeparator || "|",
        metaDescription: data.metaDescription || "",
        siteUrl: data.siteUrl || "",
        ogTitle: data.ogTitle || "",
        ogDescription: data.ogDescription || "",
        ogImage: data.ogImage || "",
        defaultKeywords: Array.isArray(data.defaultKeywords)
          ? data.defaultKeywords.join(", ")
          : "",
        robotsIndex: data.robotsIndex ?? true,
        robotsFollow: data.robotsFollow ?? true,
        googleSiteVerification: data.googleSiteVerification || "",
      });
    } catch (error) {
      showNotification(
        error.message || "Unable to connect to the server.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized, showNotification]);

  useEffect(() => {
    loadSEO();
  }, [loadSEO]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.siteTitle.trim()) {
      showNotification("Please enter the site title.", "error");
      return;
    }

    if (!form.siteUrl.trim()) {
      showNotification("Please enter the website URL.", "error");
      return;
    }

    // Send only editable SEO fields.
    // Never send MongoDB-managed fields such as _id, id,
    // key, __v, createdAt or updatedAt.

    const payload = {
      siteTitle: form.siteTitle.trim(),
      titleSeparator: form.titleSeparator.trim(),
      metaDescription: form.metaDescription.trim(),
      siteUrl: form.siteUrl.trim().replace(/\/+$/, ""),
      ogTitle: form.ogTitle.trim(),
      ogDescription: form.ogDescription.trim(),
      ogImage: form.ogImage.trim(),
      defaultKeywords: form.defaultKeywords
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean),
      robotsIndex: form.robotsIndex,
      robotsFollow: form.robotsFollow,
      googleSiteVerification: form.googleSiteVerification.trim(),
    };

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/api/seo`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (handleUnauthorized(response)) return;

      const result = await response.json().catch(() => ({}));

      if (response.status === 403) {
        showNotification(
          "You don't have permission to edit SEO settings. Please contact a Super Admin.",
          "error"
        );
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save SEO settings.");
      }

      showNotification("SEO settings saved successfully.", "success");

      await loadSEO();
    } catch (error) {
      showNotification(
        error.message || "Unable to save SEO settings.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="admin-seo">
        <div className="admin-seo-state">
          <div className="admin-seo-loader" />
          <p>Loading SEO settings...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-seo">
      <div className="admin-seo-heading">
        <div>
          <span className="admin-seo-eyebrow">
            WEBSITE OPTIMIZATION / WORKSPACE
          </span>

          <h1>SEO Management</h1>

          <p>
            Manage your website metadata, search visibility, and social sharing
            information.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* GENERAL SEO */}

        <div className="admin-seo-workspace">
          <div className="admin-seo-toolbar">
            <div className="admin-seo-section-icon">⌕</div>

            <div className="admin-seo-toolbar-content">
              <span className="admin-seo-eyebrow">01 / WEBSITE IDENTITY</span>
              <h2>General SEO</h2>
              <p>
                Set the default title and description used across your website
                when a page does not provide its own metadata.
              </p>
            </div>
          </div>

          <div className="admin-seo-form">
            <div className="admin-seo-form-grid">
              <div className="admin-seo-field full">
                <label htmlFor="seoSiteTitle">SITE TITLE *</label>

                <input
                  id="seoSiteTitle"
                  name="siteTitle"
                  value={form.siteTitle}
                  onChange={handleChange}
                  placeholder="S-DevWorks | Digital Studio"
                  maxLength={150}
                  required
                />

                <small>
                  Your default website title. Keep it clear and recognizable.
                </small>
              </div>

              <div className="admin-seo-field">
                <label htmlFor="seoTitleSeparator">TITLE SEPARATOR</label>

                <input
                  id="seoTitleSeparator"
                  name="titleSeparator"
                  value={form.titleSeparator}
                  onChange={handleChange}
                  placeholder="|"
                  maxLength={10}
                />

                <small>Separates the page title from the site title.</small>
              </div>

              <div className="admin-seo-field">
                <label htmlFor="seoSiteUrl">WEBSITE URL *</label>

                <input
                  id="seoSiteUrl"
                  name="siteUrl"
                  type="url"
                  value={form.siteUrl}
                  onChange={handleChange}
                  placeholder="https://sdevworks.com"
                  required
                />

                <small>Used as the base URL for canonical links.</small>
              </div>

              <div className="admin-seo-field full">
                <label htmlFor="seoMetaDescription">
                  DEFAULT META DESCRIPTION
                </label>

                <textarea
                  id="seoMetaDescription"
                  name="metaDescription"
                  value={form.metaDescription}
                  onChange={handleChange}
                  placeholder="Describe what S-DevWorks offers..."
                  rows={4}
                  maxLength={500}
                />

                <small>
                  Default search-result description for pages without a
                  custom description.
                </small>
              </div>
            </div>
          </div>
        </div>

        {/* SOCIAL SHARING */}

        <div className="admin-seo-workspace">
          <div className="admin-seo-toolbar">
            <div className="admin-seo-section-icon">◇</div>

            <div className="admin-seo-toolbar-content">
              <span className="admin-seo-eyebrow">02 / SOCIAL PRESENCE</span>
              <h2>Social Sharing</h2>
              <p>
                Control the default preview information shown when your
                website is shared on social platforms.
              </p>
            </div>
          </div>

          <div className="admin-seo-form">
            <div className="admin-seo-form-grid">
              <div className="admin-seo-field full">
                <label htmlFor="seoOgTitle">OPEN GRAPH TITLE</label>

                <input
                  id="seoOgTitle"
                  name="ogTitle"
                  value={form.ogTitle}
                  onChange={handleChange}
                  placeholder="S-DevWorks | Digital Studio"
                  maxLength={150}
                />
              </div>

              <div className="admin-seo-field full">
                <label htmlFor="seoOgDescription">
                  OPEN GRAPH DESCRIPTION
                </label>

                <textarea
                  id="seoOgDescription"
                  name="ogDescription"
                  value={form.ogDescription}
                  onChange={handleChange}
                  placeholder="A short introduction to S-DevWorks..."
                  rows={4}
                  maxLength={500}
                />
              </div>

              <div className="admin-seo-field full">
                <label htmlFor="seoOgImage">SOCIAL SHARE IMAGE URL</label>

                <input
                  id="seoOgImage"
                  name="ogImage"
                  type="url"
                  value={form.ogImage}
                  onChange={handleChange}
                  placeholder="https://sdevworks.com/og-image.jpg"
                />

                <small>
                  Use an absolute HTTPS URL to your preferred sharing image.
                </small>
              </div>
            </div>
          </div>
        </div>

        {/* SEARCH ENGINE SETTINGS */}

        <div className="admin-seo-workspace">
          <div className="admin-seo-toolbar">
            <div className="admin-seo-section-icon">◎</div>

            <div className="admin-seo-toolbar-content">
              <span className="admin-seo-eyebrow">03 / SEARCH VISIBILITY</span>
              <h2>Search Engine Settings</h2>
              <p>
                Configure default indexing behavior and keywords for your
                website.
              </p>
            </div>
          </div>

          <div className="admin-seo-form">
            <div className="admin-seo-form-grid">
              <div className="admin-seo-field full">
                <label htmlFor="seoKeywords">DEFAULT KEYWORDS</label>

                <textarea
                  id="seoKeywords"
                  name="defaultKeywords"
                  value={form.defaultKeywords}
                  onChange={handleChange}
                  placeholder="S-DevWorks, Web Development, App Development..."
                  rows={3}
                />

                <small>
                  Separate keywords with commas. These are default keywords;
                  individual pages can provide their own.
                </small>
              </div>
            </div>

            <div className="admin-seo-options">
              <label className="admin-seo-option">
                <input
                  type="checkbox"
                  name="robotsIndex"
                  checked={form.robotsIndex}
                  onChange={handleChange}
                />

                <span>
                  <strong>Allow Search Engine Indexing</strong>
                  <small>
                    Allows search engines to index eligible website pages.
                  </small>
                </span>

                <span
                  className={`admin-seo-toggle-status ${
                    form.robotsIndex ? "enabled" : "disabled"
                  }`}
                >
                  {form.robotsIndex ? "Enabled" : "Disabled"}
                </span>
              </label>

              <label className="admin-seo-option">
                <input
                  type="checkbox"
                  name="robotsFollow"
                  checked={form.robotsFollow}
                  onChange={handleChange}
                />

                <span>
                  <strong>Allow Link Following</strong>
                  <small>
                    Allows search engines to follow links on eligible pages.
                  </small>
                </span>

                <span
                  className={`admin-seo-toggle-status ${
                    form.robotsFollow ? "enabled" : "disabled"
                  }`}
                >
                  {form.robotsFollow ? "Enabled" : "Disabled"}
                </span>
              </label>
            </div>

            <div className="admin-seo-note">
              <span>ⓘ</span>
              <p>
                These are global defaults. Page-specific SEO settings and
                directives, such as the 404 page's noindex rule, can take
                precedence.
              </p>
            </div>
          </div>
        </div>

        {/* GOOGLE VERIFICATION */}

        <div className="admin-seo-workspace">
          <div className="admin-seo-toolbar">
            <div className="admin-seo-section-icon">G</div>

            <div className="admin-seo-toolbar-content">
              <span className="admin-seo-eyebrow">04 / SEARCH CONSOLE</span>
              <h2>Google Verification</h2>
              <p>
                Add the verification token provided by Google Search Console
                to verify ownership of your website.
              </p>
            </div>
          </div>

          <div className="admin-seo-form">
            <div className="admin-seo-field full">
              <label htmlFor="seoGoogleVerification">
                GOOGLE SITE VERIFICATION TOKEN
              </label>

              <input
                id="seoGoogleVerification"
                name="googleSiteVerification"
                value={form.googleSiteVerification}
                onChange={handleChange}
                placeholder="Enter your Google verification token"
              />

              <small>
                Enter only the token value, not the complete meta tag.
              </small>
            </div>

            <div className="admin-seo-note">
              <span>ⓘ</span>
              <p>
                Keep this token private to administrators. It is saved in
                the admin SEO settings and is not included in the public SEO
                API response.
              </p>
            </div>
          </div>
        </div>

        {/* SAVE */}

        <div className="admin-seo-save-bar">
          <div>
            <span className="admin-seo-eyebrow">CONFIGURATION</span>
            <p>
              Save your changes to update the website's global SEO settings.
            </p>
          </div>

          <button
            type="submit"
            className="admin-seo-primary-btn"
            disabled={saving}
          >
            {saving ? "Saving Changes..." : "Save SEO Settings"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AdminSEO;
