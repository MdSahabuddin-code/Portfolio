
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAdminNotification } from "../context/AdminNotificationContext";

import {
  getMaintenanceSettings,
  updateMaintenanceSettings,
} from "../services/adminMaintenanceService";

import "../styles/admin-maintenance-mode.css";

const EMPTY_FORM = {
  isEnabled: false,
  heading: "We'll Be Back Soon",
  message:
    "We're currently improving our website to serve you better. Please check back soon.",
  expectedReturnAt: "",
};

function toLocalDateTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

function formatReturnDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString(undefined, {
    dateStyle: "long",
    timeStyle: "short",
  });
}

function AdminMaintenanceMode() {
  const navigate = useNavigate();
  const { showNotification } = useAdminNotification();

  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleRequestError = useCallback(
    (error) => {
      if (error.status === 401) {
        navigate("/admin/login", { replace: true });
        return true;
      }

      if (error.status === 403) {
        showNotification(
          error.message ||
            "You don't have permission to access Maintenance Mode.",
          "error"
        );
        return true;
      }

      return false;
    },
    [navigate, showNotification]
  );

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);

      const result = await getMaintenanceSettings();
      const data = result.data || {};

      setForm({
        isEnabled: data.isEnabled ?? false,
        heading: data.heading || EMPTY_FORM.heading,
        message: data.message || EMPTY_FORM.message,
        expectedReturnAt: toLocalDateTime(data.expectedReturnAt),
      });
    } catch (error) {
      if (!handleRequestError(error)) {
        showNotification(
          error.message || "Unable to load Maintenance Mode settings.",
          "error"
        );
      }
    } finally {
      setLoading(false);
    }
  }, [handleRequestError, showNotification]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  function handleChange(event) {
    const { name, value, checked, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.heading.trim()) {
      showNotification("Please enter a maintenance heading.", "error");
      return;
    }

    if (!form.message.trim()) {
      showNotification("Please enter a maintenance message.", "error");
      return;
    }

    if (
      form.expectedReturnAt &&
      Number.isNaN(new Date(form.expectedReturnAt).getTime())
    ) {
      showNotification("Please enter a valid expected return date.", "error");
      return;
    }

    const payload = {
      isEnabled: form.isEnabled,
      heading: form.heading.trim(),
      message: form.message.trim(),
      expectedReturnAt: form.expectedReturnAt
        ? new Date(form.expectedReturnAt).toISOString()
        : null,
    };

    try {
      setSaving(true);

      await updateMaintenanceSettings(payload);

      showNotification(
        "Maintenance Mode settings saved successfully.",
        "success"
      );

      await loadSettings();
    } catch (error) {
      handleRequestError(error);

      if (error.status !== 401 && error.status !== 403) {
        showNotification(
          error.message || "Unable to save Maintenance Mode settings.",
          "error"
        );
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="admin-maintenance">
        <div className="admin-maintenance-state">
          <div className="admin-maintenance-loader" />
          <p>Loading Maintenance Mode settings...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-maintenance">
      {/* PAGE HEADING */}

      <div className="admin-maintenance-heading">
        <div>
          <span className="admin-maintenance-eyebrow">
            WEBSITE CONTROL / SYSTEM
          </span>

          <h1>Maintenance Mode</h1>

          <p>
            Temporarily control public website access while keeping the
            administration panel available.
          </p>
        </div>

        <div
          className={`admin-maintenance-status ${
            form.isEnabled ? "active" : "inactive"
          }`}
        >
          <span className="admin-maintenance-status-dot" />
          {form.isEnabled ? "Maintenance Active" : "Website Online"}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* MAINTENANCE CONTROL */}

        <div className="admin-maintenance-workspace">
          <div className="admin-maintenance-toolbar">
            <div className="admin-maintenance-section-icon">⚒</div>

            <div className="admin-maintenance-toolbar-content">
              <span className="admin-maintenance-eyebrow">
                01 / WEBSITE AVAILABILITY
              </span>

              <h2>Maintenance Control</h2>

              <p>
                Enable Maintenance Mode to temporarily replace the public
                website with your maintenance screen.
              </p>
            </div>
          </div>

          <div className="admin-maintenance-form">
            <label className="admin-maintenance-option">
              <input
                type="checkbox"
                name="isEnabled"
                checked={form.isEnabled}
                onChange={handleChange}
              />

              <span className="admin-maintenance-option-content">
                <strong>Enable Maintenance Mode</strong>

                <small>
                  Public visitors will see the maintenance page instead of
                  the normal website.
                </small>
              </span>

              <span
                className={`admin-maintenance-toggle-status ${
                  form.isEnabled ? "enabled" : "disabled"
                }`}
              >
                {form.isEnabled ? "Enabled" : "Disabled"}
              </span>
            </label>

            <div className="admin-maintenance-note">
              <span>ⓘ</span>

              <p>
                The admin login and administration panel remain accessible.
                Disabling this setting restores the public website.
              </p>
            </div>
          </div>
        </div>

        {/* PAGE CONTENT */}

        <div className="admin-maintenance-workspace">
          <div className="admin-maintenance-toolbar">
            <div className="admin-maintenance-section-icon">✎</div>

            <div className="admin-maintenance-toolbar-content">
              <span className="admin-maintenance-eyebrow">
                02 / VISITOR MESSAGE
              </span>

              <h2>Maintenance Page Content</h2>

              <p>
                Customize the heading, message, and expected return time
                displayed to website visitors.
              </p>
            </div>
          </div>

          <div className="admin-maintenance-form">
            <div className="admin-maintenance-form-grid">
              <div className="admin-maintenance-field full">
                <label htmlFor="maintenanceHeading">
                  MAINTENANCE HEADING *
                </label>

                <input
                  id="maintenanceHeading"
                  name="heading"
                  value={form.heading}
                  onChange={handleChange}
                  placeholder="We'll Be Back Soon"
                  maxLength={120}
                  required
                />

                <small>Maximum 120 characters.</small>
              </div>

              <div className="admin-maintenance-field full">
                <label htmlFor="maintenanceMessage">
                  VISITOR MESSAGE *
                </label>

                <textarea
                  id="maintenanceMessage"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell visitors why the website is temporarily unavailable..."
                  rows={5}
                  maxLength={1000}
                  required
                />

                <small>
                  Maximum 1000 characters. Keep visitors informed about the
                  temporary interruption.
                </small>
              </div>

              <div className="admin-maintenance-field full">
                <label htmlFor="maintenanceReturn">
                  EXPECTED RETURN DATE & TIME
                </label>

                <input
                  id="maintenanceReturn"
                  type="datetime-local"
                  name="expectedReturnAt"
                  value={form.expectedReturnAt}
                  onChange={handleChange}
                />

                <small>
                  Optional. Leave empty if the return time has not been
                  decided.
                </small>
              </div>
            </div>
          </div>
        </div>

        {/* LIVE PREVIEW */}

        <div className="admin-maintenance-workspace">
          <div className="admin-maintenance-toolbar">
            <div className="admin-maintenance-section-icon">◉</div>

            <div className="admin-maintenance-toolbar-content">
              <span className="admin-maintenance-eyebrow">
                03 / LIVE PREVIEW
              </span>

              <h2>Visitor Page Preview</h2>

              <p>
                Preview the content that visitors will see after your
                settings are saved.
              </p>
            </div>
          </div>

          <div className="admin-maintenance-preview-area">
            <div className="admin-maintenance-preview">
              <div className="admin-maintenance-preview-brand">
                <span className="admin-maintenance-preview-logo">S</span>
                <span>S-DEVWORKS</span>
              </div>

              <div className="admin-maintenance-preview-content">
                <span className="admin-maintenance-preview-line" />

                <span className="admin-maintenance-preview-eyebrow">
                  UNDER MAINTENANCE
                </span>

                <h2>{form.heading || "We'll Be Back Soon"}</h2>

                <p>
                  {form.message ||
                    "We're currently improving our website to serve you better."}
                </p>

                {form.expectedReturnAt && (
                  <div className="admin-maintenance-preview-return">
                    <span>EXPECTED RETURN</span>
                    <strong>
                      {formatReturnDate(form.expectedReturnAt)}
                    </strong>
                  </div>
                )}

                <span className="admin-maintenance-preview-footer">
                  THANK YOU FOR YOUR PATIENCE
                </span>
              </div>

              <div className="admin-maintenance-preview-bottom">
                STANDARD DEVELOPMENT WORKS
              </div>
            </div>

            <p className="admin-maintenance-preview-caption">
              Preview only. Changes become publicly visible after saving and
              enabling Maintenance Mode.
            </p>
          </div>
        </div>

        {/* SAVE */}

        <div className="admin-maintenance-save-bar">
          <div>
            <span className="admin-maintenance-eyebrow">
              CONFIGURATION
            </span>

            <p>
              Save your settings to update the maintenance configuration.
            </p>
          </div>

          <button
            type="submit"
            className="admin-maintenance-primary-btn"
            disabled={saving}
          >
            {saving ? "Saving Changes..." : "Save Maintenance Settings"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default AdminMaintenanceMode;
