
import { useEffect } from "react";
import { FiChevronDown, FiCode, FiLayers, FiLayout, FiSmartphone, FiTrendingUp } from "react-icons/fi";

import useSectionParallax from "../../hooks/useSectionParallax";
import Fireflies from "../../components/FireFlies";
import HeroConstellation from "../../components/HeroConstellation";

import "../../styles/services/services-hero.css";
import "../../styles/fireflies.css";

const servicesHeroNodes = [
  { Icon: FiLayout, label: "Web Design", sub: "UI & Experience" },
  { Icon: FiLayers, label: "Full-Stack", sub: "React & APIs" },
  { Icon: FiSmartphone, label: "Responsive", sub: "Mobile to 16K" },
  { Icon: FiTrendingUp, label: "Scalable", sub: "Clean Delivery" },
];

function ServicesHero() {
  const sectionRef = useSectionParallax(0.8);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("services-hero-visible");
          observer.unobserve(section);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);

    const revealFrame = requestAnimationFrame(() => {
      section.classList.add("services-hero-visible");
    });

    return () => {
      cancelAnimationFrame(revealFrame);
      observer.disconnect();
    };
  }, [sectionRef]);

  return (
    <section className="services-hero" ref={sectionRef}>
      <div className="services-hero-atmosphere" />

      <Fireflies count={20} variant="founders" />

      <div className="services-hero-container">
        <div className="services-hero-main">
          <div className="services-hero-copy">
            <div className="services-hero-eyebrow">
              <span className="services-hero-eyebrow-dot" aria-hidden="true" />
              <span>01 / WHAT WE OFFER</span>
            </div>

            <h1 className="services-hero-title">
              <span className="services-hero-title-line">
                <span className="services-hero-line-inner">What We Do.</span>
              </span>
              <span className="services-hero-title-line">
                <span className="services-hero-line-inner services-hero-accent">
                  How We Create.
                </span>
              </span>
              <span className="services-hero-title-line">
                <span className="services-hero-line-inner services-hero-em">
                  What We Build.
                </span>
              </span>
            </h1>
          </div>

          <HeroConstellation
            className="services-hero-visual"
            CoreIcon={FiCode}
            eyebrow="CAPABILITIES"
            title="Built to Scale"
            nodes={servicesHeroNodes}
          />
        </div>

        <div className="services-hero-side">
          <div className="services-hero-side-copy">
            <span className="services-hero-side-label">
              OUR EXPERTISE
            </span>

            <p>
              From thoughtful design to powerful development,
              we bring ideas to life through digital solutions
              built with purpose, creativity, and attention
              to detail.
            </p>
          </div>

          <div className="services-hero-scroll">
            <span className="services-scroll-circle"><FiChevronDown aria-hidden="true" /></span>
            <span>EXPLORE OUR SERVICES</span>
          </div>
        </div>

        <div className="services-hero-bottom">
          <span>DESIGN / DEVELOPMENT / DIGITAL SOLUTIONS</span>
          <span>STANDARD DEVELOPMENT WORKS</span>
        </div>
      </div>

      <div className="services-hero-number">01</div>
    </section>
  );
}

export default ServicesHero;
