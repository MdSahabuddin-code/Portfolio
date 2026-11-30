
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import logo from "../../assets/logo/S-Devworks-Dark.png";
import AdminQuoteTypewriter from "../components/AdminQuoteTypewriter";
import { useAdminTheme } from "../context/AdminThemeContext";

import "../styles/admin-login.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

// Inline icons keep the login screen dependency-free while still feeling
// like a polished, modern product (no social-login icons are used here).
function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 3l18 18M10.6 10.7a3.2 3.2 0 0 0 4.6 4.6M6.7 6.9C4.1 8.4 1.5 12 1.5 12S5 19 12 19c1.7 0 3.2-.4 4.5-1.1M9.3 5.2A11.7 11.7 0 0 1 12 5c7 0 10.5 7 10.5 7-.5 1-1.3 2.2-2.4 3.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 1.8v2.6M12 19.6v2.6M4.2 4.2l1.8 1.8M18 18l1.8 1.8M1.8 12h2.6M19.6 12h2.6M4.2 19.8 6 18M18 6l1.8-1.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20.4 14.5A8.6 8.6 0 1 1 9.5 3.6a7 7 0 0 0 10.9 10.9Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AdminLogin() {
  const { theme, isDark, setTheme } = useAdminTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Keep the browser tab clearly labelled while on the admin login screen.
  useEffect(() => {
    document.title = "S-DevWorks Admin";
  }, []);

  // Check whether an admin session already exists.
  useEffect(() => {
    let isMounted = true;

    async function checkSession() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          credentials: "include",
        });

        if (response.ok && isMounted) {
          navigate("/admin", { replace: true });
          return;
        }
      } catch (error) {
        console.error("Session verification failed:", error);
      } finally {
        if (isMounted) {
          setCheckingSession(false);
        }
      }
    }

    checkSession();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  // Handle admin login.
  async function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          rememberMe,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Login failed.");
      }

      // The backend sets the HTTP-only authentication cookie.
      navigate("/admin", { replace: true });
    } catch (error) {
      console.error("Admin login failed:", error);

      setError(
        error.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <main className="admin-login-page" data-theme={theme}>
        <div className="admin-login-container">
          <p className="admin-login-verifying">Verifying admin session...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-login-page" data-theme={theme}>
      <div className="admin-login-background">
        <div className="admin-login-orb admin-login-orb-one" />
        <div className="admin-login-orb admin-login-orb-two" />
        <div className="admin-login-grid" />
      </div>

      <button
        type="button"
        className="admin-login-theme-toggle"
        role="switch"
        aria-checked={!isDark}
        aria-label="Toggle light mode"
        onClick={() => setTheme(isDark ? "light" : "dark")}
      >
        <span className="admin-login-theme-track">
          <span className="admin-login-theme-icon admin-login-theme-icon--sun">
            <SunIcon />
          </span>
          <span className="admin-login-theme-icon admin-login-theme-icon--moon">
            <MoonIcon />
          </span>
          <span className="admin-login-theme-thumb" />
        </span>
      </button>

      <div className="admin-login-shell">
        <div className="admin-login-left">
          <div className="admin-login-brand admin-login-brand--desktop">
            <div className="admin-login-logo admin-login-logo--lg">
              <img src={logo} alt="S-DevWorks Logo" />
            </div>

            <span className="admin-login-portal-title">
              <span className="admin-login-portal-word admin-login-portal-word--blue">
                ADMINISTRATION
              </span>
              <span className="admin-login-portal-word admin-login-portal-word--gold">
                PORTAL
              </span>
            </span>
          </div>

          <AdminQuoteTypewriter />
        </div>

        <section className="admin-login-container">
          <div className="admin-login-brand admin-login-brand--mobile">
            <div className="admin-login-logo">
              <img src={logo} alt="S-DevWorks Logo" />
            </div>

            <span className="admin-login-portal-title">
              <span className="admin-login-portal-word admin-login-portal-word--blue">
                ADMINISTRATION
              </span>
              <span className="admin-login-portal-word admin-login-portal-word--gold">
                PORTAL
              </span>
            </span>
          </div>

          <div className="admin-login-card">
            <div className="admin-login-heading">
              <span>WELCOME BACK</span>
            </div>

            <form onSubmit={handleSubmit}>
            <div className="admin-login-field">
              <label htmlFor="adminEmail">EMAIL ADDRESS</label>

              <input
                id="adminEmail"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="admin-login-field">
              <label htmlFor="adminPassword">PASSWORD</label>

              <div className="admin-login-password-wrapper">
                <input
                  id="adminPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {error && (
              <div className="admin-login-error" role="alert">
                {error}
              </div>
            )}

            <div className="admin-login-options">
              <label className="admin-remember-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) =>
                    setRememberMe(event.target.checked)
                  }
                />

                <span>Remember me</span>
              </label>

              <span className="admin-login-secure">
                <span className="admin-secure-dot" />
                SECURE SESSION
              </span>
            </div>

            <button
              type="submit"
              className="admin-login-submit"
              disabled={loading}
            >
              <span>{loading ? "Signing In..." : "Sign In"}</span>
            </button>
          </form>

          <div className="admin-login-card-footer">
            AUTHORIZED PERSONNEL ONLY
          </div>
        </div>

          <p className="admin-login-copyright">
            © 2027 S-DevWorks. All rights reserved.
          </p>
        </section>
      </div>
    </main>
  );
}

export default AdminLogin;
