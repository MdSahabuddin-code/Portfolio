import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiArrowUpRight, FiCompass, FiHome } from "react-icons/fi";

import SeoHead from "../components/SeoHead";
import Fireflies from "../components/FireFlies";

import "../styles/not-found.css";
import "../styles/fireflies.css";

const REDIRECT_SECONDS = 5;
const RING_RADIUS = 46;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function NotFound() {
  const navigate = useNavigate();
  const location = useLocation();
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);
  const [remainingRatio, setRemainingRatio] = useState(1);

  useEffect(() => {
    const durationMs = REDIRECT_SECONDS * 1000;
    const startTime = performance.now();
    let frameId;
    let redirected = false;

    const tick = (now) => {
      const elapsed = now - startTime;
      const remainingMs = Math.max(0, durationMs - elapsed);
      const nextRatio = remainingMs / durationMs;
      const nextSeconds = Math.max(0, Math.ceil(remainingMs / 1000));

      setRemainingRatio(nextRatio);
      setSecondsLeft((prev) => (prev !== nextSeconds ? nextSeconds : prev));

      if (remainingMs <= 0) {
        if (!redirected) {
          redirected = true;
          navigate("/", { replace: true });
        }
        return;
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [navigate, location.pathname]);

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - remainingRatio);

  return (
    <main className="not-found-page">
      <SeoHead
        title="404 — Page Not Found | S-DevWorks"
        description="The requested page could not be found on S-DevWorks. Returning to the studio home page automatically."
        canonicalPath={location.pathname}
        robots="noindex, follow"
      />

      <div className="not-found-atmosphere" aria-hidden="true" />
      <div className="not-found-grid-bg" aria-hidden="true" />
      <Fireflies count={18} variant="founders" />

      <div className="not-found-bg-code" aria-hidden="true">
        404
      </div>

      <section className="not-found-shell" aria-labelledby="not-found-title">
        <div className="not-found-card">
          <div className="not-found-eyebrow">
            <span className="not-found-eyebrow-dot" aria-hidden="true" />
            <span>ERROR 404 / ROUTE NOT FOUND</span>
          </div>

          <div className="not-found-grid">
            <div className="not-found-copy">
              <div className="not-found-path-pill" title={location.pathname}>
                <FiCompass aria-hidden="true" />
                <span>{location.pathname || "/unknown"}</span>
              </div>

              <h1 id="not-found-title">
                Page Not
                <br />
                <em>Found.</em>
              </h1>

              <p className="not-found-description">
                The page you are looking for doesn&apos;t exist, was moved, or
                has an incorrect URL. We&apos;ll guide you right back to the
                studio homepage automatically.
              </p>

              <div className="not-found-actions">
                <Link to="/" replace className="not-found-home-btn shine-btn">
                  <FiHome aria-hidden="true" />
                  <span>RETURN TO HOME</span>
                  <FiArrowUpRight
                    className="not-found-btn-arrow"
                    aria-hidden="true"
                  />
                </Link>

                <Link to="/projects" className="not-found-secondary-btn">
                  <span>EXPLORE PROJECTS</span>
                  <FiArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div
              className="not-found-timer-panel"
              aria-live="polite"
              aria-atomic="true"
            >
              <div className="not-found-ring-wrap">
                <div className="not-found-ring-halo" aria-hidden="true" />

                <svg
                  className="not-found-ring-svg"
                  viewBox="0 0 120 120"
                  aria-hidden="true"
                >
                  <circle
                    className="not-found-ring-track"
                    cx="60"
                    cy="60"
                    r={RING_RADIUS}
                  />
                  <circle
                    className="not-found-ring-progress"
                    cx="60"
                    cy="60"
                    r={RING_RADIUS}
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>

                <div className="not-found-ring-center">
                  <span className="not-found-count">{secondsLeft}</span>
                  <span className="not-found-unit">
                    {secondsLeft === 1 ? "SEC" : "SECS"}
                  </span>
                </div>
              </div>

              <p className="not-found-timer-label">
                Redirecting to <strong>Home</strong> in {secondsLeft}{" "}
                {secondsLeft === 1 ? "second" : "seconds"}
              </p>
            </div>
          </div>

          <div className="not-found-footer">
            <span>S-DEVWORKS DIGITAL STUDIO</span>
            <span>AUTO-NAVIGATION ACTIVE</span>
          </div>
        </div>
      </section>
    </main>
  );
}

export default NotFound;
