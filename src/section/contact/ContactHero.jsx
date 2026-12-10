
import { useEffect, useState } from "react";
import { FiChevronDown, FiCompass, FiMessageSquare, FiSend, FiShield, FiStar } from "react-icons/fi";

import useSectionParallax from "../../hooks/useSectionParallax";
import Fireflies from "../../components/FireFlies";
import HeroConstellation from "../../components/HeroConstellation";

import "../../styles/contact/contact-hero.css";
import "../../styles/fireflies.css";

const contactHeroNodes = [
  { Icon: FiCompass, label: "Discovery", sub: "Share Your Vision" },
  { Icon: FiSend, label: "Direct Reply", sub: "Fast Turnaround" },
  { Icon: FiShield, label: "Clear Scope", sub: "Honest Estimates" },
  { Icon: FiStar, label: "Partnership", sub: "Built Together" },
];

const typewriterPhrases = [
  "WE'D LOVE TO HEAR FROM YOU",
  "HAVE AN IDEA TO SHARE?",
  "LET'S BUILD SOMETHING GREAT",
];

function ContactHero() {
  const sectionRef = useSectionParallax(0.65);

  const [displayText, setDisplayText] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // SECTION REVEAL

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("contact-hero-visible");
          observer.unobserve(section);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);

    // Ensure top hero is visible immediately even on ultra-tall 8K viewports.
    const revealFrame = requestAnimationFrame(() => {
      section.classList.add("contact-hero-visible");
    });

    return () => {
      cancelAnimationFrame(revealFrame);
      observer.disconnect();
    };
  }, [sectionRef]);

  // TYPEWRITER ANIMATION

  useEffect(() => {
    const currentPhrase = typewriterPhrases[phraseIndex];

    let delay = isDeleting ? 35 : 75;

    if (!isDeleting && displayText === currentPhrase) {
      delay = 1800;
    }

    if (isDeleting && displayText === "") {
      delay = 350;
    }

    const timeout = setTimeout(() => {
      if (!isDeleting && displayText === currentPhrase) {
        setIsDeleting(true);
      } else if (isDeleting && displayText === "") {
        setIsDeleting(false);
        setPhraseIndex(
          (previous) =>
            (previous + 1) % typewriterPhrases.length
        );
      } else {
        const nextLength = isDeleting
          ? displayText.length - 1
          : displayText.length + 1;

        setDisplayText(currentPhrase.substring(0, nextLength));
      }
    }, delay);

    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, phraseIndex]);

  return (
    <section className="contact-hero" ref={sectionRef}>
      <Fireflies count={20} variant="founders" />

      <div className="contact-hero-container">

        {/* MAIN CONTENT */}

        <div className="contact-hero-main">

          <div className="contact-hero-heading">
            {/* EYEBROW */}
            <div className="contact-hero-eyebrow">
              <span className="contact-hero-eyebrow-dot" aria-hidden="true" />
              <span>01 / GET IN TOUCH</span>
            </div>

            <span className="contact-hero-overline">
              EVERY GREAT PROJECT
            </span>

            <h1>
              <span className="contact-hero-title-line">
                <span className="contact-hero-title-line-inner">
                  Starts With
                </span>
              </span>
              <span className="contact-hero-title-line">
                <span className="contact-hero-title-line-inner">
                  <em>A Conversation.</em>
                </span>
              </span>
            </h1>

            <div className="contact-hero-heading-bottom">
              <span className="contact-hero-heading-mark">
                <span className="brand-mark-s">S</span>
                <span className="brand-mark-dev">-Dev</span>
                <span className="brand-mark-works">Works</span>
              </span>

              <span>
                LET'S CREATE SOMETHING
                <br />
                MEANINGFUL TOGETHER.
              </span>
            </div>
          </div>

          <HeroConstellation
            className="contact-hero-visual"
            CoreIcon={FiMessageSquare}
            eyebrow="CONNECT"
            title="Let's Talk Ideas"
            nodes={contactHeroNodes}
          />

        </div>

        {/* INTRODUCTION */}

        <div className="contact-hero-intro">
          <div className="contact-hero-intro-copy">
            <span
              className="contact-hero-intro-label"
              aria-label={typewriterPhrases[phraseIndex]}
            >
              <span aria-hidden="true">{displayText}</span>
              <span className="contact-typewriter-cursor" aria-hidden="true" />
            </span>

            <p className="contact-hero-description">
              Have a project in mind, a business challenge
              to solve, or simply an idea you'd like to
              explore? We'd love to hear about it.
            </p>
          </div>

          <div className="contact-hero-intro-actions">
            <p className="contact-hero-secondary">
              Tell us a little about what you're looking
              to create. We'll take the time to understand
              your requirements and explore how we can
              bring your vision to life.
            </p>

            <a
              href="#contact-form"
              className="contact-hero-link"
            >
              <span>START A CONVERSATION</span>

              <span className="contact-hero-arrow">
                <FiChevronDown aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>

        {/* BOTTOM INFORMATION */}

        <div className="contact-hero-bottom">
          <span>PROJECT ENQUIRIES / COLLABORATIONS</span>
          <span>STANDARD DEVELOPMENT WORKS</span>
        </div>

      </div>

      <div className="contact-hero-number">01</div>

    </section>
  );
}

export default ContactHero;
