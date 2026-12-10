import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";

import "../../styles/about/about-cta.css";

function AboutCta() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("about-cta-visible");
          observer.unobserve(section);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);

    const revealFrame = requestAnimationFrame(() => {
      if (section.getBoundingClientRect().top < window.innerHeight * 1.15) {
        section.classList.add("about-cta-visible");
      }
    });

    return () => {
      cancelAnimationFrame(revealFrame);
      observer.disconnect();
    };
  }, []);

  return (
    <section className="about-cta" ref={sectionRef}>
      <div className="about-cta-inner">
        <span className="about-cta-label">08 / START SOMETHING MEANINGFUL</span>
        <h2>
          Have an idea?
          <br />
          <em>Let&apos;s build it.</em>
        </h2>
        <p>
          Tell us a little about what you are working on. We will take the time to
          understand it and explore what we can create together.
        </p>
        <Link to="/contact" className="about-cta-button shine-btn">
          <span>START A CONVERSATION</span>
          <span className="about-cta-arrow" aria-hidden="true">
            <FiArrowUpRight strokeWidth={2.2} />
          </span>
        </Link>
      </div>
    </section>
  );
}

export default AboutCta;
