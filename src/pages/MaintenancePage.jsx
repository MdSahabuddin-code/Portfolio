
import "../styles/maintenance-page.css";
import logo from "../assets/logo/S-DevWorks-Light.webp";

function MaintenancePage({ settings }) {
  const expectedReturn = settings?.expectedReturnAt
    ? new Date(settings.expectedReturnAt)
    : null;

  const formattedReturn =
    expectedReturn && !Number.isNaN(expectedReturn.getTime())
      ? expectedReturn.toLocaleString(undefined, {
          dateStyle: "long",
          timeStyle: "short",
        })
      : null;

  return (
    <main className="maintenance-page">
      {/* Background atmosphere */}
      <div className="maintenance-atmosphere" />
      <div className="maintenance-grid-bg" />
      <div className="maintenance-bg-code">S</div>

      <div className="maintenance-shell">
        <section className="maintenance-card">
          {/* Brand */}
          <div className="maintenance-brand">
            <img src={logo} alt="S-DevWorks" />
          </div>

          {/* Status */}
          <div className="maintenance-eyebrow">
            <span className="maintenance-eyebrow-dot" />
            Scheduled Maintenance
          </div>

          <div className="maintenance-grid">
            {/* Main content */}
            <div className="maintenance-copy">
              <div className="maintenance-status-pill">
                <span className="maintenance-status-icon">✦</span>
                WEBSITE TEMPORARILY UNAVAILABLE
              </div>

              <h1>
                {settings?.heading || "We'll Be Back Soon"}
              </h1>

              <p className="maintenance-description">
                {settings?.message ||
                  "We're currently improving our website to serve you better. Please check back soon."}
              </p>

              {formattedReturn && (
                <div className="maintenance-return">
                  <span className="maintenance-return-icon">◷</span>

                  <div>
                    <span className="maintenance-return-label">
                      EXPECTED RETURN
                    </span>
                    <strong>{formattedReturn}</strong>
                  </div>
                </div>
              )}
            </div>

            {/* Visual panel */}
            <div className="maintenance-visual-panel">
              <div className="maintenance-visual-ring">
                <div className="maintenance-ring-halo" />

                <svg
                  className="maintenance-ring-svg"
                  viewBox="0 0 220 220"
                  role="img"
                  aria-label="Maintenance in progress"
                >
                  <circle
                    className="maintenance-ring-track"
                    cx="110"
                    cy="110"
                    r="91"
                  />

                  <circle
                    className="maintenance-ring-progress"
                    cx="110"
                    cy="110"
                    r="91"
                  />
                </svg>

                <div className="maintenance-ring-center">
                  <span className="maintenance-tools-icon">⚙</span>
                  <strong>IN</strong>
                  <span>PROGRESS</span>
                </div>

                <span className="maintenance-orbit-dot" />
              </div>

              <div className="maintenance-visual-caption">
                <span className="maintenance-caption-line" />
                <span>Building Something Better</span>
                <span className="maintenance-caption-line" />
              </div>

              <p className="maintenance-visual-description">
                We're working behind the scenes to bring you an improved
                digital experience.
              </p>
            </div>
          </div>

          {/* Bottom message */}
          <div className="maintenance-card-footer">
            <span className="maintenance-footer-line" />

            <p>
              Thank you for your patience and understanding.
            </p>

            <span className="maintenance-footer-line" />
          </div>
        </section>

        {/* Page footer */}
        <footer className="maintenance-footer">
          <span>© {new Date().getFullYear()} S-DevWorks</span>
          <span>Standard Development Works</span>
        </footer>
      </div>
    </main>
  );
}

export default MaintenancePage;
