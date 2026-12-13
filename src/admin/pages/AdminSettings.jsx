
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAdminNotification } from "../context/AdminNotificationContext";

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
  const { showNotification } = useAdminNotification();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);

  // RECOVERY EMAIL

  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryEmailVerified, setRecoveryEmailVerified] = useState(false);
  const [recoveryEmailVerifiedAt, setRecoveryEmailVerifiedAt] = useState(null);

  const [recoveryEmailInput, setRecoveryEmailInput] = useState("");
  const [recoveryOtp, setRecoveryOtp] = useState("");
  const [recoveryOtpStep, setRecoveryOtpStep] = useState(false);
  const [pendingRecoveryEmail, setPendingRecoveryEmail] = useState("");

  const [recoveryRequesting, setRecoveryRequesting] = useState(false);
  const [recoveryVerifying, setRecoveryVerifying] = useState(false);

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  // SYSTEM INFORMATION

  const [systemInfo, setSystemInfo] = useState(null);
  const [systemLoading, setSystemLoading] = useState(true);
  const [systemRefreshing, setSystemRefreshing] = useState(false);

  // ========================================
  // SESSION AND PERMISSION HANDLING
  // ========================================

  const handleSessionError = useCallback(
    (response, message = "") => {
      if (response.status === 401) {
        navigate("/admin/login", { replace: true });
        return true;
      }

      if (response.status === 403) {
        showNotification(
          message || "You don't have permission to perform this action.",
          "error"
        );
        return true;
      }

      return false;
    },
    [navigate, showNotification]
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

        const result = await response.json();

        if (handleSessionError(response, result.message)) return;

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

          setRecoveryEmail(result.data.recoveryEmail || "");
          setRecoveryEmailVerified(
            result.data.recoveryEmailVerified === true
          );
          setRecoveryEmailVerifiedAt(
            result.data.recoveryEmailVerifiedAt || null
          );
        }
      } catch (err) {
        if (active) {
          showNotification(
            err.message || "Unable to load administrator profile.",
            "error"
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
  }, [handleSessionError, showNotification]);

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

        const response = await fetch(`${API_URL}/api/system/info`, {
          method: "GET",
          credentials: "include",
        });

        const result = await response.json();

        if (handleSessionError(response, result.message)) return;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to retrieve system information."
          );
        }

        setSystemInfo(result.data);

        if (isRefresh) {
          showNotification(
            "System information refreshed successfully.",
            "success"
          );
        }
      } catch (err) {
        showNotification(
          err.message || "Unable to retrieve system information.",
          "error"
        );
      } finally {
        setSystemLoading(false);
        setSystemRefreshing(false);
      }
    },
    [handleSessionError, showNotification]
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
  }

  // ========================================
  // UPDATE PROFILE
  // ========================================

  async function handleProfileSubmit(event) {
    event.preventDefault();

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

      const result = await response.json();

      if (handleSessionError(response, result.message)) return;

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

      showNotification(
        "Profile updated successfully.",
        "success"
      );
    } catch (err) {
      showNotification(
        err.message || "Something went wrong. Please try again.",
        "error"
      );
    } finally {
      setProfileSaving(false);
    }
  }

  // ========================================
  // REQUEST RECOVERY EMAIL OTP
  // ========================================

  async function handleRecoveryEmailRequest(event) {
    event.preventDefault();

    const normalizedEmail = recoveryEmailInput.trim().toLowerCase();

    if (!normalizedEmail) {
      showNotification("Please enter a recovery email address.", "error");
      return;
    }

    if (normalizedEmail === profile.email.trim().toLowerCase()) {
      showNotification(
        "Recovery email must be different from your login email.",
        "error"
      );
      return;
    }

    try {
      setRecoveryRequesting(true);

      const response = await fetch(
        `${API_URL}/api/auth/recovery/email/request-otp`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            recoveryEmail: normalizedEmail,
          }),
        }
      );

      const result = await response.json();

      if (handleSessionError(response, result.message)) return;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to send verification OTP."
        );
      }

      setPendingRecoveryEmail(normalizedEmail);
      setRecoveryOtp("");
      setRecoveryOtpStep(true);

      showNotification(
        result.message ||
          "Verification OTP sent to your recovery email.",
        "success"
      );
    } catch (err) {
      showNotification(
        err.message || "Unable to send verification OTP.",
        "error"
      );
    } finally {
      setRecoveryRequesting(false);
    }
  }

  // ========================================
  // VERIFY RECOVERY EMAIL OTP
  // ========================================

  async function handleRecoveryEmailVerify(event) {
    event.preventDefault();

    if (!/^\d{6}$/.test(recoveryOtp.trim())) {
      showNotification(
        "Please enter a valid 6-digit verification OTP.",
        "error"
      );
      return;
    }

    try {
      setRecoveryVerifying(true);

      const response = await fetch(
        `${API_URL}/api/auth/recovery/email/verify-otp`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            otp: recoveryOtp.trim(),
          }),
        }
      );

      const result = await response.json();

      if (handleSessionError(response, result.message)) return;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to verify recovery email."
        );
      }

      setRecoveryEmail(result.recoveryEmail || pendingRecoveryEmail);
      setRecoveryEmailVerified(
        result.recoveryEmailVerified === true
      );
      setRecoveryEmailVerifiedAt(new Date().toISOString());

      setRecoveryEmailInput("");
      setRecoveryOtp("");
      setPendingRecoveryEmail("");
      setRecoveryOtpStep(false);

      showNotification(
        result.message || "Recovery email verified successfully.",
        "success"
      );
    } catch (err) {
      showNotification(
        err.message || "Unable to verify recovery email.",
        "error"
      );
    } finally {
      setRecoveryVerifying(false);
    }
  }

  // ========================================
  // CANCEL RECOVERY EMAIL VERIFICATION
  // ========================================

  function handleCancelRecoveryVerification() {
    setRecoveryOtp("");
    setRecoveryEmailInput("");
    setPendingRecoveryEmail("");
    setRecoveryOtpStep(false);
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
  }

  // ========================================
  // CHANGE PASSWORD
  // ========================================

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    if (password.newPassword.length < 8) {
      showNotification(
        "Your new password must contain at least 8 characters.",
        "error"
      );
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      showNotification(
        "New password and confirmation do not match.",
        "error"
      );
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

      if (handleSessionError(response, result.message)) return;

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

      showNotification(
        "Password changed successfully. Redirecting you to login...",
        "success"
      );

      window.setTimeout(() => {
        navigate("/admin/login", { replace: true });
      }, 1800);
    } catch (err) {
      showNotification(
        err.message || "Unable to change password. Please try again.",
        "error"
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
          RECOVERY EMAIL SECTION
      ======================================== */}

      <section className="admin-settings-workspace">

        <div className="admin-settings-toolbar">
          <div>
            <span className="admin-settings-eyebrow">
              ACCOUNT RECOVERY
            </span>

            <h2>Recovery Email</h2>

            <p>
              Set a separate email address to recover your administrator
              account if you forget your password.
            </p>
          </div>

          <div className="admin-settings-section-icon">
            ✉
          </div>
        </div>

        <div className="admin-settings-recovery-status">
          <div>
            <span className="admin-settings-recovery-label">
              CURRENT RECOVERY EMAIL
            </span>

            <strong>
              {recoveryEmail || "No recovery email configured"}
            </strong>
          </div>

          <span
            className={`admin-settings-recovery-badge ${
              recoveryEmailVerified ? "is-verified" : "is-unverified"
            }`}
          >
            <span className="admin-settings-status-dot" />
            {recoveryEmailVerified ? "Verified" : "Not verified"}
          </span>
        </div>

        {recoveryEmailVerified && recoveryEmailVerifiedAt && (
          <p className="admin-settings-recovery-meta">
            Verified on{" "}
            {new Date(recoveryEmailVerifiedAt).toLocaleString("en-IN")}
          </p>
        )}

        {!recoveryOtpStep ? (
          <form
            className="admin-settings-form"
            onSubmit={handleRecoveryEmailRequest}
          >
            <div className="admin-settings-form-grid">

              <div className="admin-settings-field full">
                <label htmlFor="recovery-email">
                  {recoveryEmailVerified
                    ? "NEW RECOVERY EMAIL ADDRESS"
                    : "RECOVERY EMAIL ADDRESS"}
                  {" *"}
                </label>

                <input
                  id="recovery-email"
                  type="email"
                  value={recoveryEmailInput}
                  onChange={(event) =>
                    setRecoveryEmailInput(event.target.value)
                  }
                  placeholder="Enter a separate recovery email address"
                  maxLength={254}
                  required
                />

                <small>
                  This address must be different from your administrator
                  login email. An OTP will be sent to verify ownership.
                </small>
              </div>

            </div>

            <div className="admin-settings-recovery-note">
              <span>ⓘ</span>

              <p>
                {recoveryEmailVerified
                  ? "Your current verified recovery email will remain active until the new email address is successfully verified."
                  : "Password recovery will not be available until you configure and verify a recovery email address."}
              </p>
            </div>

            <div className="admin-settings-form-footer">
              <button
                type="submit"
                className="admin-settings-primary-btn"
                disabled={recoveryRequesting}
              >
                {recoveryRequesting
                  ? "Sending OTP..."
                  : recoveryEmailVerified
                    ? "Verify New Email"
                    : "Send Verification OTP"}
              </button>
            </div>
          </form>
        ) : (
          <form
            className="admin-settings-form admin-settings-otp-form"
            onSubmit={handleRecoveryEmailVerify}
          >
            <div className="admin-settings-otp-message">
              <span>VERIFICATION IN PROGRESS</span>

              <p>
                A verification OTP has been sent to:
              </p>

              <strong>{pendingRecoveryEmail}</strong>
            </div>

            <div className="admin-settings-form-grid">

              <div className="admin-settings-field full">
                <label htmlFor="recovery-otp">
                  SIX-DIGIT VERIFICATION OTP *
                </label>

                <input
                  id="recovery-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={recoveryOtp}
                  onChange={(event) =>
                    setRecoveryOtp(
                      event.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                  placeholder="Enter your 6-digit OTP"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  required
                />

                <small>
                  Enter the latest OTP sent to your recovery email.
                </small>
              </div>

            </div>

            <div className="admin-settings-form-footer">
              <button
                type="button"
                className="admin-settings-secondary-btn"
                onClick={handleCancelRecoveryVerification}
                disabled={recoveryVerifying}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-settings-primary-btn"
                disabled={recoveryVerifying || recoveryOtp.length !== 6}
              >
                {recoveryVerifying ? "Verifying..." : "Verify Recovery Email"}
              </button>
            </div>
          </form>
        )}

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
        ) : (
          <div className="admin-settings-state">
            <p>System information is currently unavailable.</p>
          </div>
        )}

      </section>

    </section>
  );
}

export default AdminSettings;
