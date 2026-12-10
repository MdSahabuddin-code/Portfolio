
import "../../styles/hero.css";
import "../../styles/fireflies.css";

import heroBg from "../../assets/images/hero-bg.webp";
import useSectionParallax from "../../hooks/useSectionParallax";
import Fireflies from "../../components/FireFlies";

function Hero() {
  const sectionRef = useSectionParallax(1.2);

  return (
    <section className="hero" ref={sectionRef}>
      {/* Background image */}
      <div className="hero-background">
        <img
          src={heroBg}
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority="high"
        />
      </div>

      {/* Dark / light overlay */}
      <div className="hero-overlay"></div>

      {/* Floating fireflies */}
      <Fireflies count={22} variant="hero" />

      {/* Existing particles */}
      <div className="hero-particles" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
      </div>

      {/* Hero content */}
      <div className="hero-content">
        <span className="hero-badge">
          <span className="hero-badge-dot" aria-hidden="true"></span>
          Driven by Vision. Crafted with Purpose.
        </span>

        <h1 className="hero-heading">
          <span className="hero-line">
            <span className="hero-line-inner">WE DESIGN.</span>
          </span>
          <span className="hero-line">
            <span className="hero-line-inner">
              WE <span className="hero-accent-word">DEVELOP.</span>
            </span>
          </span>
          <span className="hero-line">
            <span className="hero-line-inner">WE CREATE.</span>
          </span>
        </h1>

        <p className="hero-description">
          Two developers. One vision.
          Building innovative digital experiences
          through creativity and technology.
        </p>

        <div className="hero-buttons">
          <a href="#projects" className="hero-btn primary-btn">
            Explore Our Work
            <svg
              className="hero-btn-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
            </svg>
          </a>

          <a href="#founders" className="hero-btn secondary-btn">
            Meet Our Team
            <svg
              className="hero-btn-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hero-scroll">
        <span>SCROLL TO EXPLORE</span>
        <div className="scroll-line"></div>
      </div>
    </section>
  );
}

export default Hero;
