
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import "../styles/footer.css";

import darkLogo from "../assets/logo/S-DevWorks-Dark.webp";
import lightLogo from "../assets/logo/S-DevWorks-Light.webp";

const Footer = () => {
  const footerRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(footer);

    return () => observer.disconnect();
  }, []);

  return (
    <footer
      ref={footerRef}
      className={`site-footer ${visible ? "footer-visible" : ""}`}
    >
      <div className="footer-wave" aria-hidden="true">
        <div className="footer-wave-track footer-wave-back">
          <svg
            className="footer-wave-svg"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path d="M0,60 C75,100 225,100 300,60 C375,20 525,20 600,60 C675,100 825,100 900,60 C975,20 1125,20 1200,60 L1200,120 L0,120 Z" />
          </svg>
          <svg
            className="footer-wave-svg"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path d="M0,60 C75,100 225,100 300,60 C375,20 525,20 600,60 C675,100 825,100 900,60 C975,20 1125,20 1200,60 L1200,120 L0,120 Z" />
          </svg>
        </div>

        <div className="footer-wave-track footer-wave-front">
          <svg
            className="footer-wave-svg"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path d="M0,60 C75,20 225,20 300,60 C375,100 525,100 600,60 C675,20 825,20 900,60 C975,100 1125,100 1200,60 L1200,120 L0,120 Z" />
          </svg>
          <svg
            className="footer-wave-svg"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path d="M0,60 C75,20 225,20 300,60 C375,100 525,100 600,60 C675,20 825,20 900,60 C975,100 1125,100 1200,60 L1200,120 L0,120 Z" />
          </svg>
        </div>
      </div>

      <div className="footer-glow" aria-hidden="true" />

      <div className="footer-container">

        {/* TOP BAR */}
        <div className="footer-top">
          <Link to="/" className="footer-logo">
            <img
              className="footer-logo-img footer-logo-img-dark"
              src={darkLogo}
              alt="S-DevWorks"
              loading="lazy"
              decoding="async"
            />
            <img
              className="footer-logo-img footer-logo-img-light"
              src={lightLogo}
              alt="S-DevWorks"
              loading="lazy"
              decoding="async"
            />
          </Link>

          <span className="footer-top-label">
            INDEPENDENT DIGITAL STUDIO
          </span>
        </div>

        {/* NAVIGATION */}
        <div className="footer-links">

          {/* EXPLORE */}
          <div className="footer-link-column">
            <span className="footer-column-title">
              EXPLORE
            </span>

            <Link to="/" className="footer-nav-link">Home</Link>
            <Link to="/projects" className="footer-nav-link">Projects</Link>
            <Link to="/services" className="footer-nav-link">Services</Link>
            <Link to="/about" className="footer-nav-link">About</Link>
            <Link to="/contact" className="footer-nav-link">Contact</Link>
          </div>

          {/* CONNECT */}
          <div className="footer-link-column">
            <span className="footer-column-title">
              CONNECT
            </span>

            <a
              href="https://github.com/MdSahabuddin-code"
              target="_blank"
              rel="noreferrer"
              className="footer-nav-link footer-connect-link"
            >
              <svg className="footer-connect-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.73.5.98 5.24.98 11.52c0 5.02 3.26 9.28 7.77 10.78.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.16.69-3.83-1.34-3.83-1.34-.52-1.31-1.26-1.66-1.26-1.66-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.74 2.65 1.24 3.3.95.1-.74.4-1.24.72-1.52-2.52-.29-5.17-1.26-5.17-5.6 0-1.24.44-2.25 1.17-3.04-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.14 1.16a10.9 10.9 0 0 1 2.86-.39c.97 0 1.95.13 2.86.39 2.18-1.47 3.14-1.16 3.14-1.16.62 1.57.23 2.73.11 3.02.73.79 1.17 1.8 1.17 3.04 0 4.35-2.65 5.3-5.18 5.59.41.35.77 1.04.77 2.1 0 1.52-.01 2.74-.01 3.11 0 .3.21.66.79.55 4.5-1.51 7.76-5.77 7.76-10.78C23.02 5.24 18.27.5 12 .5Z" />
              </svg>
              <span>GitHub — MD. Sahabuddin</span>
            </a>

            <a
              href="https://github.com/debjit-dev"
              target="_blank"
              rel="noreferrer"
              className="footer-nav-link footer-connect-link"
            >
              <svg className="footer-connect-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.73.5.98 5.24.98 11.52c0 5.02 3.26 9.28 7.77 10.78.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.16.69-3.83-1.34-3.83-1.34-.52-1.31-1.26-1.66-1.26-1.66-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.74 2.65 1.24 3.3.95.1-.74.4-1.24.72-1.52-2.52-.29-5.17-1.26-5.17-5.6 0-1.24.44-2.25 1.17-3.04-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.14 1.16a10.9 10.9 0 0 1 2.86-.39c.97 0 1.95.13 2.86.39 2.18-1.47 3.14-1.16 3.14-1.16.62 1.57.23 2.73.11 3.02.73.79 1.17 1.8 1.17 3.04 0 4.35-2.65 5.3-5.18 5.59.41.35.77 1.04.77 2.1 0 1.52-.01 2.74-.01 3.11 0 .3.21.66.79.55 4.5-1.51 7.76-5.77 7.76-10.78C23.02 5.24 18.27.5 12 .5Z" />
              </svg>
              <span>GitHub — Debjit Das</span>
            </a>

            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="footer-nav-link footer-connect-link"
            >
              <svg className="footer-connect-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.6 0 4.26 2.37 4.26 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.56V9h3.56v11.45Z" />
              </svg>
              <span>LinkedIn — MD. Sahabuddin</span>
            </a>

            <a
              href="https://www.linkedin.com/in/debjit-das-007-sai"
              target="_blank"
              rel="noreferrer"
              className="footer-nav-link footer-connect-link"
            >
              <svg className="footer-connect-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.6 0 4.26 2.37 4.26 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.56V9h3.56v11.45Z" />
              </svg>
              <span>LinkedIn — Debjit Das</span>
            </a>

            <a
              href="mailto:YOUR_STUDIO_EMAIL"
              className="footer-nav-link footer-connect-link"
            >
              <svg className="footer-connect-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
                <path d="m3.5 6 8.5 7 8.5-7" />
              </svg>
              <span>Email Us</span>
            </a>
          </div>

          {/* OUR APPROACH */}
          <div className="footer-link-column footer-studio-info">
            <span className="footer-column-title">
              OUR APPROACH
            </span>

            <p>
              Design with intention.
              <br />
              Develop with purpose.
              <br />
              Create with meaning.
            </p>
          </div>

        </div>

        {/* OVERSIZED BRAND SIGNATURE */}
        <div className="footer-signature">
          <span>
            <span className="footer-signature-s">S</span>
            <span className="footer-signature-dash">-</span>
            <span className="footer-signature-dev">Dev</span>
            <span className="footer-signature-works">Works</span>
          </span>
        </div>

        {/* BOTTOM BAR */}
        <div className="footer-bottom">

          <span className="footer-copyright">
            © {currentYear} S-DevWorks. ALL RIGHTS RESERVED.
          </span>

          <span className="footer-bottom-center">
            DESIGN · DEVELOPMENT · DIGITAL EXPERIENCES
          </span>

        </div>

      </div>
    </footer>
  );
};

export default Footer;
