
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import "../styles/footer.css";

import darkLogo from "../assets/logo/S-DevWorks-Dark.webp";
import lightLogo from "../assets/logo/S-DevWorks-Light.webp";
import initialLogo from "../assets/logo/S-DevWorks-Initial-Transparent.webp";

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
      <div className="footer-cubes-horizon" aria-hidden="true">
        <svg
          className="footer-cubes-svg"
          viewBox="0 0 1440 160"
          preserveAspectRatio="xMidYMax meet"
        >
          <defs>
            <linearGradient id="fcGoldTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF5DA" />
              <stop offset="100%" stopColor="#E6CE9D" />
            </linearGradient>
            <linearGradient id="fcGoldLeft" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DFC692" />
              <stop offset="100%" stopColor="#9B7942" />
            </linearGradient>
            <linearGradient id="fcGoldRight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8A6A37" />
              <stop offset="100%" stopColor="#3B2E18" />
            </linearGradient>
            <linearGradient id="fcGoldDeep" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C9A86A" />
              <stop offset="100%" stopColor="#6E5327" />
            </linearGradient>

            <linearGradient id="fcBlueTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EEF6FF" />
              <stop offset="100%" stopColor="#B8D7FF" />
            </linearGradient>
            <linearGradient id="fcBlueLeft" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94C2FF" />
              <stop offset="100%" stopColor="#4A90E2" />
            </linearGradient>
            <linearGradient id="fcBlueRight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2F72C4" />
              <stop offset="100%" stopColor="#163B6E" />
            </linearGradient>

            <linearGradient id="fcGlassLeft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#D6BD8B" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="fcGlassRight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D6BD8B" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#4A90E2" stopOpacity="0.25" />
            </linearGradient>

            <pattern
              id="fcPixelMosaic"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <rect width="24" height="24" fill="#9B7942" />
              <rect x="0" y="0" width="8" height="8" fill="#F3EFE6" fillOpacity="0.85" />
              <rect x="8" y="8" width="8" height="8" fill="#E6CE9D" />
              <rect x="16" y="0" width="8" height="8" fill="#4A90E2" fillOpacity="0.72" />
              <rect x="0" y="16" width="8" height="8" fill="#6E5327" />
              <rect x="16" y="16" width="8" height="8" fill="#FFF3D6" fillOpacity="0.9" />
            </pattern>

            <pattern
              id="fcPixelMosaicDark"
              width="22"
              height="22"
              patternUnits="userSpaceOnUse"
            >
              <rect width="22" height="22" fill="#23211C" />
              <rect x="0" y="0" width="11" height="11" fill="#D6BD8B" fillOpacity="0.85" />
              <rect x="11" y="11" width="11" height="11" fill="#A78C5A" />
              <rect x="11" y="0" width="11" height="11" fill="#4A90E2" fillOpacity="0.45" />
            </pattern>

            <filter id="fcGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow
                dx="0"
                dy="6"
                stdDeviation="8"
                floodColor="#D6BD8B"
                floodOpacity="0.22"
              />
            </filter>
          </defs>

          {/* LEFT CLUSTER: Frosted Gold + Pixel Grid + Solid Cube */}
          <g className="footer-cube-group footer-cube-left" filter="url(#fcGlow)">
            {/* Back Soft Matte Cube */}
            <g transform="translate(335, 76)">
              <polygon points="56,0 112,26 56,52 0,26" fill="url(#fcGoldTop)" />
              <polygon points="0,26 56,52 56,118 0,92" fill="url(#fcGoldLeft)" />
              <polygon points="56,52 112,26 112,92 56,118" fill="url(#fcGoldRight)" />
            </g>

            {/* Tilted Pixel-Checkered Cube */}
            <g transform="translate(415, 64) rotate(-8)">
              <polygon points="58,0 116,28 58,56 0,28" fill="url(#fcGoldTop)" />
              <polygon points="0,28 58,56 58,124 0,96" fill="url(#fcPixelMosaic)" />
              <polygon points="58,56 116,28 116,96 58,124" fill="url(#fcPixelMosaicDark)" />
            </g>

            {/* Front Translucent Highlight Cube */}
            <g transform="translate(495, 102) rotate(6)">
              <polygon points="44,0 88,20 44,40 0,20" fill="url(#fcGlassLeft)" />
              <polygon points="0,20 44,40 44,92 0,72" fill="url(#fcGoldLeft)" opacity="0.88" />
              <polygon points="44,40 88,20 88,72 44,92" fill="url(#fcGlassRight)" />
            </g>
          </g>

          {/* CENTER ACCENT: Tilted Cobalt-Glass Prism */}
          <g className="footer-cube-group footer-cube-center" filter="url(#fcGlow)">
            <g transform="translate(668, 98) rotate(12)">
              <polygon points="50,0 100,24 50,48 0,24" fill="url(#fcBlueTop)" />
              <polygon points="0,24 50,48 50,104 0,80" fill="url(#fcBlueLeft)" />
              <polygon points="50,48 100,24 100,80 50,104" fill="url(#fcBlueRight)" />
            </g>
          </g>

          {/* RIGHT CLUSTER: Pixel Mosaic Cube + Embossed S-DevWorks Emblem Cube */}
          <g className="footer-cube-group footer-cube-right" filter="url(#fcGlow)">
            {/* Back-right Pixel Mosaic Cube */}
            <g transform="translate(958, 72) rotate(10)">
              <polygon points="54,0 108,26 54,52 0,26" fill="url(#fcGoldTop)" />
              <polygon points="0,26 54,52 54,116 0,90" fill="url(#fcPixelMosaicDark)" />
              <polygon points="54,52 108,26 108,90 54,116" fill="url(#fcPixelMosaic)" />
            </g>

            {/* Front-right Matte Accent Cube */}
            <g transform="translate(1038, 96) rotate(-7)">
              <polygon points="46,0 92,22 46,44 0,22" fill="url(#fcGoldTop)" />
              <polygon points="0,22 46,44 46,98 0,76" fill="url(#fcGoldDeep)" />
              <polygon points="46,44 92,22 92,76 46,98" fill="url(#fcGoldLeft)" />
            </g>

            {/* Hero S-DevWorks Logo Cube */}
            <g transform="translate(848, 50) rotate(-6)">
              <polygon points="62,0 124,30 62,60 0,30" fill="url(#fcGoldTop)" />
              <polygon points="0,30 62,60 62,136 0,106" fill="url(#fcGoldLeft)" />
              <polygon points="62,60 124,30 124,106 62,136" fill="url(#fcGoldRight)" />
              {/* Embossed Circular Medallion with S-DevWorks Logo */}
              <g transform="translate(31, 80) skewY(26)">
                <circle
                  cx="0"
                  cy="0"
                  r="23"
                  fill="#171717"
                  stroke="#FFF5DA"
                  strokeWidth="2.2"
                />
                <image
                  href={initialLogo}
                  x="-17"
                  y="-17"
                  width="34"
                  height="34"
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div className="footer-glow" aria-hidden="true" />

      <div className="footer-bg" aria-hidden="true" />

      <div className="footer-vehicles" aria-hidden="true">
        <div className="footer-bg-one" />
        <div className="footer-bg-two" />
      </div>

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

          {/* SERVICES */}
          <div className="footer-link-column">
            <span className="footer-column-title">
              SERVICES
            </span>

            <Link to="/services" className="footer-nav-link">
              Web Development
            </Link>
            <Link to="/services" className="footer-nav-link">
              Application Development
            </Link>
            <Link to="/services" className="footer-nav-link">
              Custom Software
            </Link>
            <Link to="/services" className="footer-nav-link">
              Admin Dashboards &amp; POS
            </Link>
            <Link to="/services" className="footer-nav-link">
              Academic Projects
            </Link>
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
