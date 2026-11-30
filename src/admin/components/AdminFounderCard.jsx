import { useRef, useState } from "react";

import { resolveMediaUrl } from "../services/adminApiClient";

import "../../styles/about/ownership-leadership.css";
import "../styles/admin-founder-card.css";

// Reuses the exact markup/CSS classes of the public `FounderCard`
// (src/section/about/FounderCard.jsx + styles/about/ownership-leadership.css)
// so the Admin "Founders & Owners" grid renders pixel-identical 3D tilt
// cards, tabs (ABOUT/EXPERIENCE/CONTACT) and the Online · PRO badge — but
// sourced live from the database (via `member`) instead of static props,
// and with an edit/delete control overlay for CRUD.
const founderSections = ["ABOUT", "EXPERIENCE", "CONTACT"];

const ORG_LOCATION = "Kolkata, West Bengal, India";
const ORG_EMAIL = "sdevworks.official@gmail.com";

function getInitials(name) {
  return (
    (name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

function buildInitialsAvatar(name) {
  const initials = getInitials(name);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="100%" height="100%" fill="#201f1c"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Inter, sans-serif" font-size="84" font-weight="700" fill="#d6bd8b">${initials}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function AdminFounderCard({ member, onEdit, onDelete }) {
  const cardRef = useRef(null);
  const [activeSection, setActiveSection] = useState("ABOUT");

  const handlePointerMove = (event) => {
    if (
      window.matchMedia("(hover: none), (prefers-reduced-motion: reduce)")
        .matches
    ) {
      return;
    }

    const card = cardRef.current;
    if (!card) return;

    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    card.style.setProperty("--ownership-rotate-x", `${-y * 8}deg`);
    card.style.setProperty("--ownership-rotate-y", `${x * 10}deg`);
    card.style.setProperty("--ownership-glare-x", `${50 + x * 35}%`);
    card.style.setProperty("--ownership-glare-y", `${50 + y * 35}%`);
  };

  const resetPointer = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--ownership-rotate-x", "0deg");
    card.style.setProperty("--ownership-rotate-y", "0deg");
    card.style.setProperty("--ownership-glare-x", "50%");
    card.style.setProperty("--ownership-glare-y", "50%");
  };

  const avatarSrc = member.image
    ? resolveMediaUrl(member.image)
    : buildInitialsAvatar(member.name);
  const location = member.location?.trim() || ORG_LOCATION;
  const email = member.email?.trim() || ORG_EMAIL;
  const experience = member.experience || [];

  return (
    <div className="admin-founder-card-wrap">
      <div className="admin-founder-card-toolbar">
        <button
          type="button"
          className="admin-founder-card-btn"
          title="Edit team member"
          onClick={onEdit}
        >
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        </button>
        <button
          type="button"
          className="admin-founder-card-btn is-danger"
          title="Delete team member"
          onClick={onDelete}
        >
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 7h16M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2m2 0-1 13a2 2 0 01-2 2H8a2 2 0 01-2-2L5 7h14z" />
          </svg>
        </button>
      </div>

      <article
        className="ownership-card-stage"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
      >
        <div className="ownership-card" ref={cardRef}>
          <div className="ownership-card-glow" aria-hidden="true" />
          <div className="ownership-card-glare" aria-hidden="true" />

          <header className="ownership-card-header">
            <div className="ownership-card-topline">
              <span className="ownership-card-status">
                <span className="ownership-card-status-dot" />
                Online
              </span>
              <span className="ownership-card-badge">PRO</span>
            </div>

            <div className="ownership-card-portrait">
              <img src={avatarSrc} alt={`${member.name} portrait`} />
            </div>

            <h3 className="ownership-card-name">{member.name}</h3>
            <p className="ownership-card-role">{member.role}</p>
            <div className="ownership-card-accent" aria-hidden="true" />
          </header>

          <div className="ownership-card-body">
            {activeSection === "ABOUT" && (
              <div className="ownership-card-panel">
                <span className="ownership-card-label">ABOUT</span>
                <p className="ownership-card-description">{member.bio}</p>
                {member.focus && (
                  <div className="ownership-card-focus">
                    <span>FOCUS</span>
                    <strong>{member.focus}</strong>
                  </div>
                )}
                <div
                  className="ownership-card-socials"
                  aria-label="Social profiles"
                >
                  <a
                    href={member.linkedin || "https://www.linkedin.com"}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label="LinkedIn"
                    title="LinkedIn"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.56V9h3.56v11.45z" />
                    </svg>
                  </a>
                  <a
                    href={member.github || "https://github.com"}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label="GitHub"
                    title="GitHub"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.95 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.47 9.47 0 0 1 5 0c1.9-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.69 0 3.85-2.35 4.7-4.58 4.94.36.32.68.93.68 1.88v2.78c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
                    </svg>
                  </a>
                </div>
              </div>
            )}

            {activeSection === "EXPERIENCE" && (
              <div className="ownership-card-panel ownership-card-timeline">
                <span className="ownership-card-label">WORK EXPERIENCE</span>
                {experience.length === 0 && (
                  <p>No work experience added yet.</p>
                )}
                {experience.map((item, index) => (
                  <div
                    className="ownership-card-timeline-item"
                    key={item._id || index}
                  >
                    <span>
                      {item.duration || String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeSection === "CONTACT" && (
              <div className="ownership-card-panel ownership-card-contact">
                <span className="ownership-card-label">CONTACT</span>
                <p>
                  For projects, partnerships, and collaborations, use the
                  public contact form.
                </p>
                <div className="ownership-card-contact-details">
                  <span aria-hidden="true">⌖</span>
                  <span>{location}</span>
                </div>
                <div className="ownership-card-contact-details">
                  <span aria-hidden="true">✉</span>
                  <a href={`mailto:${email}`}>{email}</a>
                </div>
                <a href="/contact" className="ownership-card-contact-link">
                  <span>START A CONVERSATION</span>
                  <svg
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                </a>
              </div>
            )}
          </div>

          <nav
            className="ownership-card-tabs"
            aria-label={`${member.name} profile sections`}
          >
            {founderSections.map((section) => (
              <button
                type="button"
                key={section}
                className={activeSection === section ? "is-active" : ""}
                onClick={() => setActiveSection(section)}
                aria-pressed={activeSection === section}
              >
                {section}
              </button>
            ))}
          </nav>
        </div>
      </article>
    </div>
  );
}

export default AdminFounderCard;
