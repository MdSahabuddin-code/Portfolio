import { Link } from "react-router-dom";

import "../styles/admin-neon-cards.css";

/**
 * Reusable 3D "Neon" depth-fold card (the ".ux-parent/.ux-card" system).
 * Used by the Dashboard statistics strip and the Categories grid so both
 * surfaces share one implementation instead of duplicated markup/CSS.
 *
 * Props:
 *  - theme: "mint" | "violet" | "solar" | "ocean" | "prism" | "void"
 *  - icon: <path /> element(s) rendered inside the orbiting glass circle
 *  - value: optional big stat value (e.g. a count)
 *  - title: card title
 *  - text: supporting description line
 *  - actions: optional array of { label, icon, onClick, danger } rendered as
 *    small round buttons in the bottom-left (edit/delete, etc.)
 *  - linkTo / linkLabel: optional bottom-right router link ("View" CTA)
 *  - rightSlot: optional custom node for the bottom-right area instead of a link
 */
function NeonCard({
  theme = "mint",
  icon,
  value,
  title,
  text,
  actions = [],
  linkTo,
  linkLabel = "View",
  rightSlot,
}) {
  return (
    <div className={`ux-parent ux-parent--${theme}`}>
      <div className="ux-card">
        <div className="ux-logo" aria-hidden="true">
          <span className="ux-circle" />
          <span className="ux-circle" />
          <span className="ux-circle" />
          <span className="ux-circle" />
          <span className="ux-circle">
            {icon && (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#fff">
                {icon}
              </svg>
            )}
          </span>
        </div>

        <div className="ux-glass" />

        <div className="ux-content">
          {value !== undefined && value !== null && (
            <span className="ux-stat-value">{value}</span>
          )}
          <span className="ux-title">{title}</span>
          {text && <span className="ux-text">{text}</span>}
        </div>

        <div className="ux-bottom">
          <div className="ux-social">
            {actions.map((action, index) => (
              <button
                type="button"
                key={action.label || index}
                className={`ux-social-btn ${action.danger ? "is-danger" : ""}`}
                title={action.label}
                aria-label={action.label}
                onClick={action.onClick}
                tabIndex={action.onClick ? 0 : -1}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                  {action.icon}
                </svg>
              </button>
            ))}
          </div>

          {linkTo ? (
            <Link to={linkTo} className="ux-more">
              <span className="ux-more-btn">{linkLabel}</span>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </Link>
          ) : (
            rightSlot || null
          )}
        </div>
      </div>
    </div>
  );
}

export default NeonCard;
