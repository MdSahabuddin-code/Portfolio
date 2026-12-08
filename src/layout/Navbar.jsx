
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import "../styles/navbar.css";

import darkLogo from "../assets/logo/S-DevWorks-Dark.webp";
import lightLogo from "../assets/logo/S-DevWorks-Light.webp";
import brandIcon from "../assets/logo/S-DevWorks-Initial-Transparent.webp";

const PUBLIC_THEME_KEY = "sdevworks_public_theme";

function readInitialDarkMode() {
  if (typeof window === "undefined") return true;
  try {
    const stored = window.localStorage.getItem(PUBLIC_THEME_KEY);
    if (stored === "light") return false;
    if (stored === "dark") return true;
  } catch {
    // Ignore storage access errors in private browsing.
  }
  return document.documentElement.getAttribute("data-theme") !== "light";
}

function Navbar() {
  const [darkMode, setDarkMode] = useState(readInitialDarkMode);
  const location = useLocation();

  useEffect(() => {
    const theme = darkMode ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem(PUBLIC_THEME_KEY, theme);
    } catch {
      // Ignore storage write errors.
    }
  }, [darkMode]);

  const navItems = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Projects", path: "/projects" },
    { name: "Services", path: "/services" },
    { name: "Contact", path: "/contact" },
  ];

  function toggleTheme(isLightMode) {
    setDarkMode(!isLightMode);
  }

  return (
    <header className="navbar">

      {/* Dynamic Logo */}
      <Link to="/" className="navbar-logo">
        <img
          src={darkMode ? darkLogo : lightLogo}
          alt="S-DevWorks"
          decoding="async"
          fetchPriority="high"
        />
      </Link>

      {/* Navigation Links */}
      <nav className="nav-menu" aria-label="Main navigation">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`nav-link ${item.path === "/" ? "nav-link-brand" : ""} ${
              location.pathname === item.path ? "active" : ""
            }`}
          >
            {item.path === "/" ? (
              <>
                <img
                  className="nav-link-icon"
                  src={brandIcon}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                />
                <span className="nav-brand-text">
                  <span className="nav-brand-dev">-Dev</span>
                  <span className="nav-brand-works">Works</span>
                </span>
              </>
            ) : (
              item.name
            )}
          </Link>
        ))}
      </nav>

      {/* Animated Theme Switch */}
      <label className="switch">
        <input
          type="checkbox"
          checked={!darkMode}
          onChange={(e) => toggleTheme(e.target.checked)}
          aria-label="Toggle light and dark theme"
        />

        <span className="slider">
          <span className="star star_1"></span>
          <span className="star star_2"></span>
          <span className="star star_3"></span>

          <svg
            className="cloud"
            viewBox="0 0 100 60"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              fill="#fff"
              d="M25 48 C10 48 8 30 20 24 C23 10 44 8 51 22 C65 10 85 20 82 37 C99 43 91 55 77 55 H25 Z"
            />
          </svg>
        </span>
      </label>

    </header>
  );
}

export default Navbar;
