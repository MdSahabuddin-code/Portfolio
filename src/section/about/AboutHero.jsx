
import { useEffect } from "react";
import { FiChevronDown, FiCpu, FiLayers } from "react-icons/fi";
import { RiCodeSSlashLine, RiCompasses2Line, RiSparklingLine } from "react-icons/ri";

import useSectionParallax from "../../hooks/useSectionParallax";
import Fireflies from "../../components/FireFlies";
import HeroConstellation from "../../components/HeroConstellation";

import "../../styles/about/about-hero.css";
import "../../styles/fireflies.css";

const aboutHeroNodes = [
  { Icon: RiCompasses2Line, label: "Design", sub: "Thoughtful UI" },
  { Icon: RiCodeSSlashLine, label: "Clean Code", sub: "Modern Stack" },
  { Icon: FiCpu, label: "Architecture", sub: "Built to Scale" },
  { Icon: RiSparklingLine, label: "Experience", sub: "Human First" },
];

function AboutHero() {
  const sectionRef = useSectionParallax(1);

  // Entrance reveal animation
  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("about-hero-visible");
          observer.unobserve(section);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);

    const revealFrame = requestAnimationFrame(() => {
      section.classList.add("about-hero-visible");
    });

    return () => {
      cancelAnimationFrame(revealFrame);
      observer.disconnect();
    };
  }, [sectionRef]);

  return (
    <section className="about-hero" ref={sectionRef}>

      {/* Modernized Animated Studio Atmosphere */}
      <div className="about-hero-atmosphere" aria-hidden="true">
        <div className="about-hero-grid" />
        <div className="about-hero-aurora about-hero-aurora--primary" />
        <div className="about-hero-aurora about-hero-aurora--secondary" />
        <div className="about-hero-beam" />
        <div className="about-hero-orbit about-hero-orbit--outer" />
        <div className="about-hero-orbit about-hero-orbit--inner" />
      </div>

      {/* Floating Fireflies */}
      <Fireflies count={18} variant="founders" />

      {/* Main Content */}
      <div className="about-hero-container">

        <div className="about-hero-main">
          <div className="about-hero-copy">
            <div className="about-hero-eyebrow">
              <span className="about-hero-eyebrow-dot" aria-hidden="true"></span>
              <span>THE STUDIO / OUR STORY</span>
            </div>

            <h1 className="about-hero-title">
              <span className="about-hero-title-line">
                <span className="about-hero-title-line-inner">Beyond Code.</span>
              </span>
              <span className="about-hero-title-line">
                <span className="about-hero-title-line-inner about-hero-accent">
                  Creating Digital
                </span>
              </span>
              <span className="about-hero-title-line">
                <span className="about-hero-title-line-inner">Experiences.</span>
              </span>
            </h1>
          </div>

          <HeroConstellation
            className="about-hero-visual"
            CoreIcon={FiLayers}
            eyebrow="CRAFTING"
            title="Something Good"
            nodes={aboutHeroNodes}
          />
        </div>

        <div className="about-hero-bottom">

          <p className="about-hero-description">
            We are S-DevWorks, an independent digital studio
            combining thoughtful design and modern development
            to create meaningful digital experiences.
          </p>

          <div className="about-hero-scroll">
            <span className="scroll-circle"><FiChevronDown aria-hidden="true" /></span>
            <span>SCROLL TO EXPLORE</span>
          </div>

        </div>

      </div>

      {/* Decorative Number */}
      <div className="about-hero-number">
        01
      </div>

    </section>
  );
}

export default AboutHero;
