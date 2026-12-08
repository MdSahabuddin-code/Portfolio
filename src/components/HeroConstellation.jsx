import "../styles/shared/hero-constellation.css";

const slotClasses = ["one", "two", "three", "four"];

/**
 * Shared animated orbital icon showcase positioned beside page hero copy.
 */
function HeroConstellation({ CoreIcon, eyebrow, title, nodes, className = "" }) {
  return (
    <div className={className} aria-hidden="true">
      <div className="hero-stage">
        <div className="hero-stage-ring hero-stage-ring--outer" />
        <div className="hero-stage-ring hero-stage-ring--inner" />

        <div className="hero-stage-core">
          <span className="hero-stage-core-icon">
            <CoreIcon />
          </span>
          <span className="hero-stage-core-eyebrow">{eyebrow}</span>
          <strong className="hero-stage-core-title">{title}</strong>
        </div>

        {nodes.map(({ Icon, label, sub }, idx) => (
          <div
            key={label}
            className={`hero-stage-node hero-stage-node--${slotClasses[idx] || "one"}`}
          >
            <span className="hero-stage-node-icon">
              <Icon />
            </span>
            <div className="hero-stage-node-copy">
              <strong>{label}</strong>
              <span>{sub}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HeroConstellation;
