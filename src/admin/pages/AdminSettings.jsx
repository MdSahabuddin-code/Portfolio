import { useAdminTheme } from "../context/AdminThemeContext";

import "../styles/admin-shared.css";
import "../styles/admin-settings.css";

function AdminSettings() {
  const { theme, setTheme, isDark } = useAdminTheme();

  return (
    <div className="admin-shared admin-settings">
      <div className="admin-shared-header">
        <div>
          <span className="admin-section-eyebrow">PREFERENCES</span>
          <h2>
            Workspace <span>Settings</span>
          </h2>
          <p>
            Personalize how the S-DevWorks admin workspace looks on this
            browser. Your choice is remembered automatically, so it's still
            applied the next time you sign in here — even after days or
            months away.
          </p>
        </div>
      </div>

      <section className="admin-settings-card">
        <div className="admin-settings-card-info">
          <span className="admin-settings-card-icon" aria-hidden="true">
            {isDark ? "🌙" : "☀️"}
          </span>

          <div>
            <h3>Appearance</h3>
            <p>
              Switch between the signature dark workspace and a bright,
              high-contrast light surface. Defaults to dark on a browser
              that hasn't chosen yet.
            </p>
          </div>
        </div>

        <div className="admin-theme-switch-group">
          <button
            type="button"
            className={`admin-theme-option ${isDark ? "is-active" : ""}`}
            onClick={() => setTheme("dark")}
          >
            <span className="admin-theme-option-icon">🌙</span>
            Dark
          </button>

          <button
            type="button"
            className="admin-theme-switch"
            role="switch"
            aria-checked={!isDark}
            aria-label="Toggle light mode"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            data-theme={theme}
          >
            <span className="admin-theme-switch-track">
              <span className="admin-theme-switch-icon admin-theme-switch-icon--sun">☀️</span>
              <span className="admin-theme-switch-icon admin-theme-switch-icon--moon">🌙</span>
              <span className="admin-theme-switch-thumb" />
            </span>
          </button>

          <button
            type="button"
            className={`admin-theme-option ${!isDark ? "is-active" : ""}`}
            onClick={() => setTheme("light")}
          >
            <span className="admin-theme-option-icon">☀️</span>
            Light
          </button>
        </div>
      </section>

      <section className="admin-settings-card admin-settings-meta">
        <div className="admin-settings-card-info">
          <span className="admin-settings-card-icon" aria-hidden="true">⚙</span>
          <div>
            <h3>About this preference</h3>
            <p>
              Saved locally to this browser only. Signing in from a
              different browser or device starts on the default dark
              theme until a preference is chosen there too.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminSettings;
