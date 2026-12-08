
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiChevronDown, FiGlobe, FiLayout, FiTerminal, FiZap } from "react-icons/fi";
import { RiRocketLine } from "react-icons/ri";

import useSectionParallax from "../../hooks/useSectionParallax";
import Fireflies from "../../components/FireFlies";
import HeroConstellation from "../../components/HeroConstellation";

import "../../styles/projects/projects-hero.css";
import "../../styles/fireflies.css";

const projectsHeroNodes = [
  { Icon: FiLayout, label: "Interfaces", sub: "Fluid Craft" },
  { Icon: FiTerminal, label: "Full-Stack", sub: "Clean Systems" },
  { Icon: FiGlobe, label: "Web Apps", sub: "Live Products" },
  { Icon: FiZap, label: "Performance", sub: "Fast & Reliable" },
];

function ProjectsHero() {
  const sectionRef = useSectionParallax(0.25);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("projects-hero-visible");
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);

    const revealFrame = requestAnimationFrame(() => {
      section.classList.add("projects-hero-visible");
    });

    return () => {
      cancelAnimationFrame(revealFrame);
      observer.disconnect();
    };
  }, [sectionRef]);

  return (
    <section
      className="projects-hero"
      ref={sectionRef}
    >
      {/* Subtle overlay over the shared page background */}
      <div className="projects-hero-overlay" />

      {/* Fireflies */}
      <Fireflies count={20} variant="founders" />

      {/* Content */}
      <div className="projects-hero-content">

        <div className="projects-hero-main">
          <div className="projects-hero-copy">
            <div className="projects-hero-eyebrow">
              <span className="projects-hero-eyebrow-dot" aria-hidden="true" />
              <span>S-DEVWORKS / OUR CREATIVE UNIVERSE</span>
            </div>

            <h1 className="projects-hero-title">
              <span className="projects-title-line">
                <span className="projects-hero-line-inner">We Create</span>
              </span>

              <span className="projects-title-highlight">
                <span className="projects-hero-line-inner">Digital</span>
              </span>

              <span className="projects-title-line">
                <span className="projects-hero-line-inner">Experiences.</span>
              </span>
            </h1>

            <p className="projects-hero-description">
              From ambitious ideas to meaningful digital
              experiences. Explore the work, creativity,
              and technology behind everything we build.
            </p>

            <div className="projects-hero-actions">
              <a
                href="#project-collection"
                className="projects-hero-primary"
              >
                Explore Our Work
                <span><FiArrowUpRight aria-hidden="true" /></span>
              </a>

              <Link
                to="/contact"
                className="projects-hero-secondary"
              >
                Start a Project
                <span><FiArrowUpRight aria-hidden="true" /></span>
              </Link>
            </div>
          </div>

          <HeroConstellation
            className="projects-hero-visual"
            CoreIcon={RiRocketLine}
            eyebrow="LAUNCHPAD"
            title="Build Something Good"
            nodes={projectsHeroNodes}
          />
        </div>

        <div className="projects-hero-footer">

          <div className="projects-hero-scroll">
            <span className="projects-scroll-icon">
              <FiChevronDown aria-hidden="true" />
            </span>

            <span>SCROLL TO DISCOVER</span>
          </div>

          <span className="projects-hero-index">
            SELECTED WORK — 2026
          </span>

        </div>
      </div>

      {/* Decorative watermark */}
      <div className="projects-hero-watermark">
        PROJECTS
      </div>

    </section>
  );
}

export default ProjectsHero;
