import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiMail, FiMapPin } from "react-icons/fi";

const founderSections = ["ABOUT", "EXPERIENCE", "CONTACT"];

function FounderCard({ founder }) {
  const cardRef = useRef(null);
  const [activeSection, setActiveSection] = useState("ABOUT");

  const handlePointerMove = (event) => {
    if (window.matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) {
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

  return (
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
            <span className="ownership-card-badge">{founder.role}</span>
          </div>

          <div className="ownership-card-portrait">
            <img src={founder.avatarSrc} alt={`${founder.name} portrait`} />
          </div>

          <h3 className="ownership-card-name">{founder.name}</h3>
          <p className="ownership-card-role">{founder.role}</p>
          <div className="ownership-card-accent" aria-hidden="true" />
        </header>

        <div className="ownership-card-body">
          {activeSection === "ABOUT" && (
            <div className="ownership-card-panel">
              <span className="ownership-card-label">ABOUT</span>
              <p className="ownership-card-description">{founder.about}</p>
              <div className="ownership-card-focus">
                <span>FOCUS</span>
                <strong>{founder.focus}</strong>
              </div>
              <div className="ownership-card-socials" aria-label="Social profiles">
                <a
                  href={founder.linkedin || "https://www.linkedin.com"}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.56V9h3.56v11.45z" />
                  </svg>
                </a>
                <a
                  href={founder.github || "https://github.com"}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="GitHub"
                  title="GitHub"
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                    <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.95 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.47 9.47 0 0 1 5 0c1.9-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.69 0 3.85-2.35 4.7-4.58 4.94.36.32.68.93.68 1.88v2.78c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
                  </svg>
                </a>
              </div>
            </div>
          )}

          {activeSection === "EXPERIENCE" && (
            <div className="ownership-card-panel ownership-card-timeline">
              <span className="ownership-card-label">WORK EXPERIENCE</span>
              {founder.experience.map((item) => (
                <div className="ownership-card-timeline-item" key={item.year}>
                  <span>{item.year}</span>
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
              <p>For projects, partnerships, and collaborations, use the public contact form.</p>
              <div className="ownership-card-contact-details">
                <span aria-hidden="true"><FiMapPin strokeWidth={2} /></span>
                <span>Kolkata, West Bengal, India</span>
              </div>
              <div className="ownership-card-contact-details">
                <span aria-hidden="true"><FiMail strokeWidth={2} /></span>
                <a href="mailto:sdevworks.official@gmail.com">sdevworks.official@gmail.com</a>
              </div>
              <Link to="/contact" className="ownership-card-contact-link">
                <span>START A CONVERSATION</span>
                <span className="ownership-card-contact-arrow" aria-hidden="true">
                  <FiArrowUpRight strokeWidth={2.2} />
                </span>
              </Link>
            </div>
          )}
        </div>

        <nav className="ownership-card-tabs" aria-label={`${founder.name} profile sections`}>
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
  );
}

export default FounderCard;
