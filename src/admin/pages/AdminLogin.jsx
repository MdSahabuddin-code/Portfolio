import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import darkLogo from "../../assets/logo/S-DevWorks-Dark.webp";
import lightLogo from "../../assets/logo/S-DevWorks-Light.webp";
import SeoHead from "../../components/SeoHead";
import AdminQuoteTypewriter from "../components/AdminQuoteTypewriter";
import { useAdminTheme } from "../context/AdminThemeContext";

import "../styles/admin-login.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const OTP_LENGTH = 6;
const DEFAULT_OTP_SECONDS = 180;
const DONUT_RADIUS = 46;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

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

function OtpDonutTimer({ remainingMs, totalSeconds }) {
  const totalMs = Math.max(1, totalSeconds * 1000);
  const clampedMs = Math.max(0, Math.min(totalMs, remainingMs));
  const progress = clampedMs / totalMs;
  const remainingSeconds = Math.ceil(clampedMs / 1000);
  const dashOffset = DONUT_CIRCUMFERENCE * (1 - progress);
  const isExpired = remainingSeconds <= 0;

  return (
    <div
      className={`admin-otp-timer ${isExpired ? "is-expired" : ""}`}
      role="timer"
      aria-live="polite"
      aria-label={
        isExpired
          ? "OTP expired after 3 minutes"
          : `${remainingSeconds} seconds remaining`
      }
    >
      <div className="admin-otp-donut-wrap">
        <svg
          className="admin-otp-donut-svg"
          viewBox="0 0 112 112"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="adminOtpGoldGrad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#f6ddaa" />
              <stop offset="55%" stopColor="#d6bd8b" />
              <stop offset="100%" stopColor="#9c7538" />
            </linearGradient>
          </defs>
          <circle
            className="admin-otp-donut-track"
            cx="56"
            cy="56"
            r={DONUT_RADIUS}
          />
          <circle
            className="admin-otp-donut-progress"
            cx="56"
            cy="56"
            r={DONUT_RADIUS}
            strokeDasharray={DONUT_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>

        <div className="admin-otp-donut-center">
          <strong>{remainingSeconds}s</strong>
          <span>{isExpired ? "EXPIRED" : "VALIDITY"}</span>
        </div>
      </div>

      <div className="admin-otp-timer-caption">
        <span className="admin-otp-timer-title">
          {isExpired ? "Security Code Expired" : "OTP Active Window"}
        </span>
        <span className="admin-otp-timer-sub">
          {isExpired
            ? "3-minute validity elapsed. Generate a new 6-digit OTP."
            : "Expires automatically after 3 minutes (180 seconds)."}
        </span>
      </div>
    </div>
  );
}

function AdminLogin() {
  const { theme, isDark, setTheme } = useAdminTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  // Step 2: 2FA OTP challenge state (present only after valid email + password)
  const [otpChallenge, setOtpChallenge] = useState(null);
  const [otpDigits, setOtpDigits] = useState(Array(OTP_LENGTH).fill(""));
  const [remainingMs, setRemainingMs] = useState(DEFAULT_OTP_SECONDS * 1000);

  const otpInputRefs = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "S-DevWorks Admin";
  }, []);

  // Verify existing admin session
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
      } catch (sessionError) {
        console.error("Session verification failed:", sessionError);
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

  // Smooth wall-clock countdown for the 180-second golden donut timer
  useEffect(() => {
    if (!otpChallenge?.expiresAtMs) return undefined;

    const updateRemaining = () => {
      const next = Math.max(0, otpChallenge.expiresAtMs - Date.now());
      setRemainingMs(next);
    };

    updateRemaining();
    const intervalId = setInterval(updateRemaining, 150);
    return () => clearInterval(intervalId);
  }, [otpChallenge]);

  // Focus first OTP input box when OTP step opens
  useEffect(() => {
    if (otpChallenge) {
      requestAnimationFrame(() => {
        otpInputRefs.current[0]?.focus();
      });
    }
  }, [otpChallenge]);

  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const isOtpExpired = Boolean(otpChallenge) && remainingMs <= 0;
  const otpString = otpDigits.join("");

  // Step 1: Verify Email & Password -> backend generates & emails 6-digit OTP
  async function handleSubmitCredentials(event) {
    event.preventDefault();

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setInfoMessage("");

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

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Login failed.");
      }

      if (result.requiresOtp && result.data?.challengeToken) {
        const ttl = Number(result.data.expiresInSeconds) || DEFAULT_OTP_SECONDS;
        const expiresAtMs = result.data.expiresAt
          ? new Date(result.data.expiresAt).getTime()
          : Date.now() + ttl * 1000;

        setOtpDigits(Array(OTP_LENGTH).fill(""));
        setRemainingMs(Math.max(0, expiresAtMs - Date.now()));
        setOtpChallenge({
          challengeToken: result.data.challengeToken,
          maskedEmail: result.data.maskedEmail || "S-DevWorks mail",
          totalSeconds: ttl,
          expiresAtMs,
        });
        setInfoMessage(
          result.message ||
            "Verification code sent to S-DevWorks official admin mail."
        );
        return;
      }

      navigate("/admin", { replace: true });
    } catch (loginError) {
      console.error("Admin login failed:", loginError);
      setError(
        loginError.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // Step 2: Verify 6-digit OTP against DB
  async function handleVerifyOtp(event) {
    event.preventDefault();

    if (!otpChallenge) return;

    if (isOtpExpired) {
      setError(
        "Your 3-minute OTP has expired. Click Generate New OTP to continue."
      );
      return;
    }

    if (!/^\d{6}$/.test(otpString)) {
      setError("Please enter all 6 numeric digits from your verification email.");
      const firstEmpty = otpDigits.findIndex((digit) => !digit);
      otpInputRefs.current[firstEmpty >= 0 ? firstEmpty : 0]?.focus();
      return;
    }

    try {
      setLoading(true);
      setError("");
      setInfoMessage("");

      const response = await fetch(`${API_URL}/api/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          challengeToken: otpChallenge.challengeToken,
          otp: otpString,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        if (result.otpExpired) {
          setRemainingMs(0);
          setOtpChallenge((previous) =>
            previous ? { ...previous, expiresAtMs: Date.now() } : previous
          );
        }
        throw new Error(result.message || "OTP verification failed.");
      }

      navigate("/admin", { replace: true });
    } catch (verifyError) {
      console.error("Admin OTP verification failed:", verifyError);
      setError(
        verifyError.message || "Unable to verify OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // Generate New OTP once 3-minute countdown reaches 0
  async function handleResendOtp() {
    if (!otpChallenge || !isOtpExpired || resending) return;

    try {
      setResending(true);
      setError("");
      setInfoMessage("");

      const response = await fetch(`${API_URL}/api/auth/resend-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          challengeToken: otpChallenge.challengeToken,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not generate a new OTP.");
      }

      const ttl = Number(result.data?.expiresInSeconds) || DEFAULT_OTP_SECONDS;
      const expiresAtMs = result.data?.expiresAt
        ? new Date(result.data.expiresAt).getTime()
        : Date.now() + ttl * 1000;

      setOtpDigits(Array(OTP_LENGTH).fill(""));
      setRemainingMs(Math.max(0, expiresAtMs - Date.now()));
      setOtpChallenge({
        challengeToken: result.data.challengeToken,
        maskedEmail: result.data.maskedEmail || otpChallenge.maskedEmail,
        totalSeconds: ttl,
        expiresAtMs,
      });
      setInfoMessage("A fresh 6-digit OTP has been sent to S-DevWorks mail.");
      requestAnimationFrame(() => {
        otpInputRefs.current[0]?.focus();
      });
    } catch (resendError) {
      console.error("Admin OTP resend failed:", resendError);
      setError(resendError.message || "Could not generate a new OTP.");
    } finally {
      setResending(false);
    }
  }

  async function handleBackToCredentials() {
    const token = otpChallenge?.challengeToken;
    setOtpChallenge(null);
    setOtpDigits(Array(OTP_LENGTH).fill(""));
    setError("");
    setInfoMessage("");

    if (token) {
      fetch(`${API_URL}/api/auth/cancel-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ challengeToken: token }),
      }).catch(() => {});
    }
  }

  function handleOtpBoxChange(index, rawValue) {
    const cleaned = String(rawValue || "").replace(/\D/g, "");

    if (!cleaned) {
      setOtpDigits((previous) => {
        const next = [...previous];
        next[index] = "";
        return next;
      });
      setError("");
      return;
    }

    // Handle multi-digit typing / mobile OTP autofill / paste fallback
    if (cleaned.length > 1) {
      const slice = cleaned.slice(0, OTP_LENGTH - index).split("");
      setOtpDigits((previous) => {
        const next = [...previous];
        slice.forEach((digit, offset) => {
          next[index + offset] = digit;
        });
        return next;
      });
      const focusIdx = Math.min(OTP_LENGTH - 1, index + slice.length);
      otpInputRefs.current[focusIdx]?.focus();
      setError("");
      return;
    }

    setOtpDigits((previous) => {
      const next = [...previous];
      next[index] = cleaned;
      return next;
    });
    setError("");

    if (index < OTP_LENGTH - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpBoxKeyDown(index, event) {
    if (event.key === "Backspace") {
      if (otpDigits[index]) {
        setOtpDigits((previous) => {
          const next = [...previous];
          next[index] = "";
          return next;
        });
        event.preventDefault();
        return;
      }

      if (index > 0) {
        setOtpDigits((previous) => {
          const next = [...previous];
          next[index - 1] = "";
          return next;
        });
        otpInputRefs.current[index - 1]?.focus();
        event.preventDefault();
      }
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
      event.preventDefault();
    } else if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      otpInputRefs.current[index + 1]?.focus();
      event.preventDefault();
    }
  }

  function handleOtpPaste(index, event) {
    const pasted = event.clipboardData
      ?.getData("text")
      ?.replace(/\D/g, "");
    if (!pasted) return;
    event.preventDefault();

    const startIndex = pasted.length >= OTP_LENGTH ? 0 : index;
    const digitsToFill = pasted.slice(0, OTP_LENGTH - startIndex).split("");

    setOtpDigits((previous) => {
      const next = [...previous];
      digitsToFill.forEach((digit, offset) => {
        next[startIndex + offset] = digit;
      });
      return next;
    });

    const nextFocus = Math.min(OTP_LENGTH - 1, startIndex + digitsToFill.length);
    otpInputRefs.current[nextFocus]?.focus();
    setError("");
  }

  if (checkingSession) {
    return (
      <main className="admin-login-page" data-theme={theme}>
        <SeoHead
          title="S-DevWorks Admin Portal"
          description="Private administrative sign-in portal for S-DevWorks."
          canonicalPath="/admin/login"
          robots="noindex, nofollow"
        />
        <div className="admin-login-container">
          <p className="admin-login-verifying">Verifying admin session...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-login-page" data-theme={theme}>
      <SeoHead
        title="S-DevWorks Admin Portal"
        description="Private administrative sign-in portal for S-DevWorks."
        canonicalPath="/admin/login"
        robots="noindex, nofollow"
      />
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
              <img src={isDark ? darkLogo : lightLogo} alt="S-DevWorks Logo" />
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
              <img src={isDark ? darkLogo : lightLogo} alt="S-DevWorks Logo" />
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
            {!otpChallenge ? (
              <>
                <div className="admin-login-heading">
                  <span>WELCOME BACK</span>
                </div>

                <form onSubmit={handleSubmitCredentials}>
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
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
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
                      2FA PROTECTED
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="admin-login-submit"
                    disabled={loading}
                  >
                    <span>{loading ? "Sending OTP..." : "Sign In"}</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="admin-otp-stage">
                <div className="admin-login-heading admin-otp-heading">
                  <span>TWO-FACTOR VERIFICATION</span>
                  <h2>Verify Security Code</h2>
                  <p>
                    Enter the 6-digit OTP sent to S-DevWorks mail (
                    <strong>{otpChallenge.maskedEmail}</strong>).
                  </p>
                </div>

                <OtpDonutTimer
                  remainingMs={remainingMs}
                  totalSeconds={otpChallenge.totalSeconds}
                />

                <form onSubmit={handleVerifyOtp}>
                  <div className="admin-otp-label-row">
                    <span>ENTER 6-DIGIT OTP</span>
                    <span>{otpString.length} / 6</span>
                  </div>

                  <div
                    className={`admin-otp-boxes ${error ? "has-error" : ""} ${isOtpExpired ? "is-expired" : ""}`}
                    role="group"
                    aria-label="6-digit OTP code"
                  >
                    {otpDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(element) => {
                          otpInputRefs.current[index] = element;
                        }}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        maxLength={1}
                        className={`admin-otp-box ${digit ? "has-digit" : ""}`}
                        value={digit}
                        onChange={(event) =>
                          handleOtpBoxChange(index, event.target.value)
                        }
                        onKeyDown={(event) => handleOtpBoxKeyDown(index, event)}
                        onPaste={(event) => handleOtpPaste(index, event)}
                        disabled={loading || resending}
                        aria-label={`OTP digit ${index + 1} of 6`}
                      />
                    ))}
                  </div>

                  {infoMessage && !error && (
                    <div className="admin-otp-info" role="status">
                      {infoMessage}
                    </div>
                  )}

                  {error && (
                    <div className="admin-login-error" role="alert">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="admin-login-submit admin-otp-submit"
                    disabled={
                      loading ||
                      resending ||
                      isOtpExpired ||
                      otpString.length !== OTP_LENGTH
                    }
                  >
                    <span>
                      {loading ? "Verifying OTP..." : "Verify & Enter Portal"}
                    </span>
                  </button>

                  <div className="admin-otp-actions">
                    <button
                      type="button"
                      className="admin-otp-resend-btn"
                      onClick={handleResendOtp}
                      disabled={!isOtpExpired || resending || loading}
                    >
                      {resending
                        ? "Generating New OTP..."
                        : isOtpExpired
                          ? "Generate New OTP"
                          : `New OTP in ${remainingSeconds}s`}
                    </button>

                    <button
                      type="button"
                      className="admin-otp-back-btn"
                      onClick={handleBackToCredentials}
                      disabled={loading || resending}
                    >
                      &larr; Change Login
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="admin-login-card-footer">
              AUTHORIZED PERSONNEL ONLY
            </div>
          </div>

          <p className="admin-login-copyright">
            © {new Date().getFullYear()} S-DevWorks. All rights reserved.
          </p>
        </section>
      </div>
    </main>
  );
}

export default AdminLogin;
