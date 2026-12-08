import { resolveMediaUrl } from "../services/adminApiClient";
import founderOneImage from "../../assets/Founders/1.jpeg";
import founderTwoImage from "../../assets/Founders/2.jpg";

/**
 * Simplified, non-interactive live preview of the Team Member booklet
 * modal's current form values. Loosely adapts the visual language of the
 * public `FounderCard` (circular portrait, name/role, about blurb, social
 * links, experience list) without the 3D tilt/pointer physics.
 */
function AdminTeamPreviewCard({ form }) {
  const initials =
    (form.name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?";

  const experience = (form.experience || []).filter(
    (item) => item.title?.trim() || item.company?.trim()
  );

  const normalizedName = (form.name || "").toLowerCase();
  const fallbackImage = normalizedName.includes("debjit")
    ? founderTwoImage
    : normalizedName.includes("sahabuddin")
      ? founderOneImage
      : "";
  const portraitSrc = form.image ? resolveMediaUrl(form.image) : fallbackImage;

  return (
    <div className="admin-team-preview-card">
      <span className="admin-team-preview-eyebrow">Live Preview</span>

      <div className="admin-team-preview-portrait">
        {portraitSrc ? (
          <img src={portraitSrc} alt={form.name || "Preview"} />
        ) : (
          <span>{initials}</span>
        )}
      </div>

      <h4 className="admin-team-preview-name">{form.name || "Full Name"}</h4>
      <p className="admin-team-preview-role">{form.role || "Designation"}</p>

      {form.bio && <p className="admin-team-preview-bio">{form.bio}</p>}

      {form.focus && (
        <div className="admin-team-preview-focus">
          <span>FOCUS</span>
          <strong>{form.focus}</strong>
        </div>
      )}


      {(form.linkedin || form.github) && (
        <div className="admin-team-preview-socials">
          {form.linkedin && (
            <a
              href={form.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              title="LinkedIn"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.56V9h3.56v11.45z" />
              </svg>
            </a>
          )}
          {form.github && (
            <a
              href={form.github}
              target="_blank"
              rel="noreferrer noopener"
              title="GitHub"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.95 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.47 9.47 0 0 1 5 0c1.9-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.69 0 3.85-2.35 4.7-4.58 4.94.36.32.68.93.68 1.88v2.78c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
              </svg>
            </a>
          )}
        </div>
      )}

      {(form.location || form.email) && (
        <div className="admin-team-preview-contact">
          {form.location && <span>⌖ {form.location}</span>}
          {form.email && <span>✉ {form.email}</span>}
        </div>
      )}

      {experience.length > 0 && (
        <div className="admin-team-preview-experience">
          <span className="admin-team-preview-label">Experience</span>
          {experience.map((item, index) => (
            <div className="admin-team-preview-experience-item" key={index}>
              <strong>{item.title || "Untitled role"}</strong>
              {(item.company || item.duration) && (
                <small>
                  {[item.company, item.duration].filter(Boolean).join(" · ")}
                </small>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminTeamPreviewCard;
