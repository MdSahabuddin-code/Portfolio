
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/admin-settings.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

function formatUptime(seconds = 0) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const parts = [];

  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);

  parts.push(`${remainingSeconds}s`);

  return parts.join(" ");
}

function AdminSettings() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  // SYSTEM INFORMATION
  const [systemInfo, setSystemInfo] = useState(null);
  const [systemLoading, setSystemLoading] = useState(true);
  const [systemRefreshing, setSystemRefreshing] = useState(false);
  const [systemError, setSystemError] = useState("");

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
  // FETCH ADMIN PROFILE
  // ========================================

  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          credentials: "include",
        });

        if (handleSessionError(response)) return;

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load administrator profile."
          );
        }

        if (active) {
          setProfile({
            name: result.data.name || "",
            email: result.data.email || "",
          });
        }
      } catch (err) {
        if (active) {
          setProfileError(
            err.message || "Unable to load administrator profile."
          );
        }
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [handleSessionError]);

  // ========================================
  // FETCH LIVE SYSTEM INFORMATION
  // ========================================

  const fetchSystemInformation = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setSystemRefreshing(true);
        } else {
          setSystemLoading(true);
        }

        setSystemError("");

        const response = await fetch(`${API_URL}/api/system/info`, {
          method: "GET",
          credentials: "include",
        });

        if (handleSessionError(response)) return;

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to retrieve system information."
          );
        }

        setSystemInfo(result.data);
      } catch (err) {
        setSystemError(
          err.message || "Unable to retrieve system information."
        );
      } finally {
        setSystemLoading(false);
        setSystemRefreshing(false);
      }
    },
    [handleSessionError]
  );

  useEffect(() => {
    fetchSystemInformation();

  }, [fetchSystemInformation]);

  // ========================================
  // PROFILE INPUT
  // ========================================

  function handleProfileChange(event) {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: value,
    }));

    setProfileError("");
    setProfileSuccess("");
  }

  // ========================================
  // UPDATE PROFILE
  // ========================================

  async function handleProfileSubmit(event) {
    event.preventDefault();

    setProfileError("");
    setProfileSuccess("");

    try {
      setProfileSaving(true);

      const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: profile.name.trim(),
          email: profile.email.trim(),
        }),
      });

      if (handleSessionError(response)) return;

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update administrator profile."
        );
      }

      const updatedProfile = {
        name: result.data.name,
        email: result.data.email,
      };

      setProfile(updatedProfile);

      window.dispatchEvent(
        new CustomEvent("admin-profile-updated", {
          detail: updatedProfile,
        })
      );

      setProfileSuccess("Profile updated successfully.");
    } catch (err) {
      setProfileError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setProfileSaving(false);
    }
  }

  // ========================================
  // PASSWORD INPUT
  // ========================================

  function handlePasswordChange(event) {
    const { name, value } = event.target;

    setPassword((current) => ({
      ...current,
      [name]: value,
    }));

    setPasswordError("");
    setPasswordSuccess("");
  }

  // ========================================
  // CHANGE PASSWORD
  // ========================================

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (password.newPassword.length < 8) {
      setPasswordError(
        "Your new password must contain at least 8 characters."
      );
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    try {
      setPasswordSaving(true);

      const response = await fetch(
        `${API_URL}/api/auth/change-password`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            currentPassword: password.currentPassword,
            newPassword: password.newPassword,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to change password."
        );
      }

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordSuccess(
        "Password changed successfully. Redirecting you to login..."
      );

      window.setTimeout(() => {
        navigate("/admin/login", { replace: true });
      }, 1800);
    } catch (err) {
      setPasswordError(
        err.message || "Unable to change password. Please try again."
      );
    } finally {
      setPasswordSaving(false);
    }
  }

  // ========================================
  // LOADING STATE
  // ========================================

  if (profileLoading) {
    return (
      <section className="admin-settings">
        <div className="admin-settings-state">
          <div className="admin-settings-loader" />
          <p>Loading your settings...</p>
        </div>
      </section>
    );
  }

  // ========================================
  // SETTINGS PAGE
  // ========================================

  return (
    <section className="admin-settings">

      {/* PAGE HEADING */}

      <div className="admin-settings-heading">
        <div>
          <span className="admin-settings-eyebrow">
            WORKSPACE / CONFIGURATION
          </span>

          <h1>Settings</h1>

          <p>
            Manage your administrator account, security and system details.
          </p>
        </div>
      </div>

      {/* ========================================
          PROFILE SECTION
      ======================================== */}

      <section className="admin-settings-workspace">

        <div className="admin-settings-toolbar">
          <div>
            <span className="admin-settings-eyebrow">
              ACCOUNT MANAGEMENT
            </span>

            <h2>Personal Profile</h2>

            <p>
              Manage the personal information associated with your admin account.
            </p>
          </div>

          <div className="admin-settings-avatar">
            {profile.name.charAt(0).toUpperCase() || "A"}
          </div>
        </div>

        <form
          className="admin-settings-form"
          onSubmit={handleProfileSubmit}
        >
          <div className="admin-settings-form-grid">

            <div className="admin-settings-field">
              <label htmlFor="admin-name">FULL NAME *</label>

              <input
                id="admin-name"
                type="text"
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
                placeholder="Enter your full name"
                minLength={2}
                maxLength={80}
                required
              />
            </div>

            <div className="admin-settings-field">
              <label htmlFor="admin-email">EMAIL ADDRESS *</label>

              <input
                id="admin-email"
                type="email"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
                placeholder="Enter your email address"
                maxLength={254}
                required
              />

              <small>
                This email address is used for your administrator account.
              </small>
            </div>

          </div>

          {profileError && (
            <div className="admin-settings-alert error" role="alert">
              {profileError}
            </div>
          )}

          {profileSuccess && (
            <div className="admin-settings-alert success" role="status">
              {profileSuccess}
            </div>
          )}

          <div className="admin-settings-form-footer">
            <button
              type="submit"
              className="admin-settings-primary-btn"
              disabled={profileSaving}
            >
              {profileSaving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>

      </section>

      {/* ========================================
          SECURITY SECTION
      ======================================== */}

      <section className="admin-settings-workspace">

        <div className="admin-settings-toolbar">
          <div>
            <span className="admin-settings-eyebrow">
              ACCOUNT SECURITY
            </span>

            <h2>Change Password</h2>

            <p>
              Update your password to keep your administrator account secure.
            </p>
          </div>

          <div className="admin-settings-section-icon">
            ◈
          </div>
        </div>

        <form
          className="admin-settings-form"
          onSubmit={handlePasswordSubmit}
        >

          <div className="admin-settings-form-grid">

            <div className="admin-settings-field full">
              <label htmlFor="current-password">
                CURRENT PASSWORD *
              </label>

              <input
                id="current-password"
                type={showPasswords ? "text" : "password"}
                name="currentPassword"
                value={password.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter your current password"
                autoComplete="current-password"
                required
              />
            </div>

            <div className="admin-settings-field">
              <label htmlFor="new-password">
                NEW PASSWORD *
              </label>

              <input
                id="new-password"
                type={showPasswords ? "text" : "password"}
                name="newPassword"
                value={password.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter a new password"
                autoComplete="new-password"
                minLength={8}
                required
              />

              <small>
                Use at least 8 characters.
              </small>
            </div>

            <div className="admin-settings-field">
              <label htmlFor="confirm-password">
                CONFIRM NEW PASSWORD *
              </label>

              <input
                id="confirm-password"
                type={showPasswords ? "text" : "password"}
                name="confirmPassword"
                value={password.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm your new password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

          </div>

          <label className="admin-settings-show-password">
            <input
              type="checkbox"
              checked={showPasswords}
              onChange={(event) => setShowPasswords(event.target.checked)}
            />

            <span>Show passwords</span>
          </label>

          <div className="admin-settings-security-note">
            <span>ⓘ</span>

            <p>
              After changing your password, you will be logged out and
              required to sign in again using your new password.
            </p>
          </div>

          {passwordError && (
            <div className="admin-settings-alert error" role="alert">
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div className="admin-settings-alert success" role="status">
              {passwordSuccess}
            </div>
          )}

          <div className="admin-settings-form-footer">
            <button
              type="submit"
              className="admin-settings-primary-btn"
              disabled={passwordSaving}
            >
              {passwordSaving ? "Updating..." : "Update Password"}
            </button>
          </div>

        </form>

      </section>

      {/* ========================================
          LIVE SYSTEM INFORMATION
      ======================================== */}

      <section className="admin-settings-workspace">

        <div className="admin-settings-toolbar">
          <div>
            <span className="admin-settings-eyebrow">
              WORKSPACE DETAILS
            </span>

            <h2>System Information</h2>

            <p>
              Live technical information and service health of your
              S-DevWorks administration system.
            </p>
          </div>

          <div className="admin-settings-section-icon">
            ◉
          </div>
        </div>

        <div className="admin-settings-system-toolbar">
          <div>
            <span className="admin-settings-eyebrow">
              SYSTEM HEALTH
            </span>

            <strong
              className={`admin-settings-system-status ${
                systemInfo ? "is-online" : "is-unavailable"
              }`}
            >
              <span className="admin-settings-status-dot" />
              {systemLoading
                ? "Checking system..."
                : systemInfo
                  ? "Information available"
                  : "Information unavailable"}
            </strong>
          </div>

          <button
            type="button"
            className="admin-settings-primary-btn"
            onClick={() => fetchSystemInformation(true)}
            disabled={systemLoading || systemRefreshing}
          >
            {systemRefreshing ? "Refreshing..." : "Refresh Information"}
          </button>
        </div>

        {systemLoading ? (
          <div className="admin-settings-state">
            <div className="admin-settings-loader" />
            <p>Retrieving live system information...</p>
          </div>
        ) : systemError ? (
          <div className="admin-settings-alert error" role="alert">
            {systemError}
          </div>
        ) : systemInfo ? (
          <>
            <div className="admin-settings-information">

              <div className="admin-settings-info-item">
                <span>APPLICATION</span>
                <strong>{systemInfo.application.name}</strong>
              </div>

              <div className="admin-settings-info-item">
                <span>APPLICATION VERSION</span>
                <strong>{systemInfo.application.version}</strong>
              </div>

              <div className="admin-settings-info-item">
                <span>APPLICATION STATUS</span>
                <strong>{systemInfo.application.status}</strong>
              </div>

              <div className="admin-settings-info-item">
                <span>BACKEND STATUS</span>
                <strong>{systemInfo.backend.status}</strong>
              </div>

              <div className="admin-settings-info-item">
                <span>BACKEND ENVIRONMENT</span>
                <strong>{systemInfo.backend.environment}</strong>
              </div>

              <div className="admin-settings-info-item">
                <span>NODE.JS VERSION</span>
                <strong>{systemInfo.backend.nodeVersion}</strong>
              </div>

              <div className="admin-settings-info-item">
                <span>BACKEND UPTIME</span>
                <strong>
                  {formatUptime(systemInfo.backend.uptime)}
                </strong>
              </div>

              <div className="admin-settings-info-item">
                <span>DATABASE</span>
                <strong>{systemInfo.database.name}</strong>
              </div>

              <div className="admin-settings-info-item">
                <span>DATABASE CONNECTION</span>
                <strong>{systemInfo.database.status}</strong>
              </div>

              <div className="admin-settings-info-item">
                <span>AUTHENTICATION</span>
                <strong>
                  {systemInfo.authentication.method} ·{" "}
                  {systemInfo.authentication.storage}
                </strong>
              </div>

              <div className="admin-settings-info-item">
                <span>FRONTEND FRAMEWORK</span>
                <strong>React + Vite</strong>
              </div>

              <div className="admin-settings-info-item">
                <span>LAST CHECKED</span>
                <strong>
                  {new Date(systemInfo.checkedAt).toLocaleString("en-IN")}
                </strong>
              </div>

            </div>

            <div className="admin-settings-system-note">
              <span>ⓘ</span>

              <p>
                System information is retrieved directly from your protected
                backend API. Refresh to check the latest backend and database
                connection status.
              </p>
            </div>
          </>
        ) : null}

      </section>

    </section>
  );
}

export default AdminSettings;
