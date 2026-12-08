import { useCallback, useEffect, useState } from "react";

import {
  getSenderSettings,
  saveSenderSettings,
} from "../services/adminEmailSenderService";

import "../styles/admin-shared.css";
import "../styles/admin-emails.css";

const PROVIDERS = [
  { value: "gmail", label: "Gmail" },
  { value: "outlook", label: "Outlook" },
  { value: "yahoo", label: "Yahoo" },
  { value: "custom", label: "Custom SMTP" },
];

const EMPTY_FORM = {
  provider: "gmail",
  email: "",
  appPassword: "",
  smtpHost: "",
  smtpPort: "",
  smtpSecure: true,
};

function trim(value) {
  return typeof value === "string" ? value.trim() : value;
}

function AdminEmailSender() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [savedForm, setSavedForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getSenderSettings();
      const data = result.data || {};
      const next = {
        provider: data.provider || "gmail",
        email: data.email || "",
        appPassword: data.appPassword || "",
        smtpHost: data.smtpHost || "",
        smtpPort: data.smtpPort != null ? String(data.smtpPort) : "",
        smtpSecure: data.smtpSecure !== false,
      };
      setForm(next);
      setSavedForm(next);
      setUpdatedAt(data.updatedAt || null);
    } catch (err) {
      setError(err.message || "Unable to load sender email settings right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleCancel() {
    setForm(savedForm);
    setError("");
    setSuccess("");
  }

  async function handleSave(event) {
    event.preventDefault();

    const email = trim(form.email);
    const appPassword = trim(form.appPassword);

    if (!email) {
      setError("Email address is required.");
      return;
    }
    if (!appPassword) {
      setError("App password is required.");
      return;
    }
    if (form.provider === "custom" && (!trim(form.smtpHost) || !form.smtpPort)) {
      setError("SMTP host and port are required for a custom provider.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        provider: form.provider,
        email,
        appPassword,
      };

      if (form.provider === "custom") {
        payload.smtpHost = trim(form.smtpHost);
        payload.smtpPort = Number(form.smtpPort);
        payload.smtpSecure = !!form.smtpSecure;
      }

      const result = await saveSenderSettings(payload);
      const data = result.data || {};
      const next = {
        provider: data.provider || "gmail",
        email: data.email || "",
        appPassword: data.appPassword || "",
        smtpHost: data.smtpHost || "",
        smtpPort: data.smtpPort != null ? String(data.smtpPort) : "",
        smtpSecure: data.smtpSecure !== false,
      };
      setForm(next);
      setSavedForm(next);
      setUpdatedAt(data.updatedAt || null);
      setSuccess("Sender email settings saved. New contact submissions will use this account immediately.");
    } catch (err) {
      setError(err.message || "Unable to save sender email settings right now.");
    } finally {
      setSaving(false);
    }
  }

  const isCustom = form.provider === "custom";
  const isDirty = JSON.stringify(form) !== JSON.stringify(savedForm);

  return (
    <div className="admin-shared admin-emails">
      <div className="admin-shared-header">
        <div>
          <span className="admin-section-eyebrow">EMAILS</span>
          <h2>
            Sender <span>Email</span>
          </h2>
          <p>
            The mail account the server uses to notify your team whenever
            someone submits the Contact Us form. Changes here take effect on
            the very next submission — no restart required.
          </p>
        </div>
      </div>

      {error && <div className="admin-shared-banner">{error}</div>}
      {success && <div className="admin-shared-banner is-success">{success}</div>}

      {loading ? (
        <div className="admin-shared-loading">
          <div className="admin-spinner" />
          <span>Loading sender settings...</span>
        </div>
      ) : (
        <form className="admin-emails-card" onSubmit={handleSave}>
          <div className="admin-form-row-split">
            <div className="admin-form-row">
              <label>Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                onBlur={(event) => updateField("email", trim(event.target.value))}
                placeholder="yourinbox@gmail.com"
                required
              />
            </div>

            <div className="admin-form-row">
              <label>Email Provider</label>
              <select
                value={form.provider}
                onChange={(event) => updateField("provider", event.target.value)}
              >
                {PROVIDERS.map((provider) => (
                  <option key={provider.value} value={provider.value}>
                    {provider.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-form-row">
            <label>App Password</label>
            <div className="admin-password-field">
              <input
                type={showPassword ? "text" : "password"}
                value={form.appPassword}
                onChange={(event) => updateField("appPassword", event.target.value)}
                onBlur={(event) => updateField("appPassword", trim(event.target.value))}
                placeholder="16-character app password"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide app password" : "Show app password"}
                title={showPassword ? "Hide app password" : "Show app password"}
              >
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>
            <span className="admin-form-hint">
              For Gmail, this is an App Password generated from your Google
              Account security settings — not your normal login password.
              Leading/trailing spaces are trimmed automatically. Use the eye
              icon to reveal the currently saved password so you can confirm
              it before saving.
            </span>
          </div>

          {isCustom && (
            <div className="admin-form-row-split">
              <div className="admin-form-row">
                <label>SMTP Host</label>
                <input
                  type="text"
                  value={form.smtpHost}
                  onChange={(event) => updateField("smtpHost", event.target.value)}
                  onBlur={(event) => updateField("smtpHost", trim(event.target.value))}
                  placeholder="smtp.yourprovider.com"
                  required={isCustom}
                />
              </div>

              <div className="admin-form-row">
                <label>SMTP Port</label>
                <input
                  type="number"
                  value={form.smtpPort}
                  onChange={(event) => updateField("smtpPort", event.target.value)}
                  placeholder="587"
                  required={isCustom}
                />
              </div>
            </div>
          )}

          {isCustom && (
            <label className="admin-emails-checkbox">
              <input
                type="checkbox"
                checked={form.smtpSecure}
                onChange={(event) => updateField("smtpSecure", event.target.checked)}
              />
              Use a secure (SSL/TLS) connection
            </label>
          )}

          {updatedAt && (
            <p className="admin-shared-meta-text">
              Last updated {new Date(updatedAt).toLocaleString()}
            </p>
          )}

          <div className="admin-modal-footer">
            <span className="admin-shared-meta-text">
              {isDirty ? "You have unsaved changes." : "Everything is saved."}
            </span>

            <div className="admin-modal-footer-actions">
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={handleCancel}
                disabled={saving || !isDirty}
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
      )}
    </div>
  );
}

export default AdminEmailSender;
