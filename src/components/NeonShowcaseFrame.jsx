import "../styles/shared/neon-showcase-cards.css";

/**
 * Shared 3D colorful DepthFold frame matching the Admin Dashboard NeonCard aesthetic
 * (vibrant gradient base, frosted glass depth-fold layer, and 5 concentric orbiting
 * glass circles with a top-right foreground icon), while keeping the host section's
 * rectangular card dimensions.
 */
function NeonShowcaseFrame({ icon, children }) {
  return (
    <div className="neon-card-body">
      <div className="neon-card-orbits" aria-hidden="true">
        <span className="neon-card-circle" />
        <span className="neon-card-circle" />
        <span className="neon-card-circle" />
        <span className="neon-card-circle" />
        <span className="neon-card-circle">{icon}</span>
      </div>

      <div className="neon-card-glass" aria-hidden="true" />

      <div className="neon-card-content">{children}</div>
    </div>
  );
}

export default NeonShowcaseFrame;
