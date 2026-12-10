
import { useEffect, useRef } from "react";
import { FaBrain, FaGithub, FaJava, FaLinkedin, FaServer } from "react-icons/fa";
import { FiArrowUpRight } from "react-icons/fi";
import {
  SiCss,
  SiDocker,
  SiDotnet,
  SiExpress,
  SiFigma,
  SiHtml5,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiNodedotjs,
  SiPhp,
  SiPython,
  SiReact,
  SiSharp,
  SiSonarqubeserver,
  SiTrivy,
} from "react-icons/si";
import { TbCloudCode, TbLayoutDashboard } from "react-icons/tb";
import { VscAzure, VscAzureDevops, VscTerminalPowershell } from "react-icons/vsc";
import "../../styles/founders.css";
import "../../styles/fireflies.css";

import useSectionParallax from "../../hooks/useSectionParallax";
import Fireflies from "../../components/FireFlies";

import founderOne from "../../assets/Founders/1.jpeg";
import founderTwo from "../../assets/Founders/2.jpg";

const founderOneSkills = [
  { label: "Java", Icon: FaJava, color: "#F89820", lightColor: "#C85A00" },
  { label: "AI & Machine Learning", Icon: FaBrain, color: "#C084FC", lightColor: "#7E22CE" },
  { label: "HTML", Icon: SiHtml5, color: "#E34F26", lightColor: "#C73A16" },
  { label: "CSS", Icon: SiCss, color: "#38BDF8", lightColor: "#0369A1" },
  { label: "React", Icon: SiReact, color: "#61DAFB", lightColor: "#0284C7" },
  { label: "JavaScript", Icon: SiJavascript, color: "#F7DF1E", lightColor: "#B45309" },
  { label: "PHP", Icon: SiPhp, color: "#8993BE", lightColor: "#4F5B93" },
  { label: "Frontend", Icon: TbLayoutDashboard, color: "#2DD4BF", lightColor: "#0F766E" },
  { label: "Backend", Icon: FaServer, color: "#4ADE80", lightColor: "#15803D" },
];

const founderTwoSkills = [
  { label: "Node.js", Icon: SiNodedotjs, color: "#68A063", lightColor: "#2F7A2A" },
  { label: "Express", Icon: SiExpress, color: "#E5E0D8", lightColor: "#2B2620" },
  { label: "C#", Icon: SiSharp, color: "#A855F7", lightColor: "#6B21A8" },
  { label: ".NET", Icon: SiDotnet, color: "#8B5CF6", lightColor: "#5B21B6" },
  { label: "MongoDB", Icon: SiMongodb, color: "#47A248", lightColor: "#2E7D32" },
  { label: "MySQL", Icon: SiMysql, color: "#4479A1", lightColor: "#005E86" },
  { label: "React", Icon: SiReact, color: "#61DAFB", lightColor: "#0284C7" },
  { label: "Python", Icon: SiPython, color: "#FFD43B", lightColor: "#1D4ED8" },
  { label: "Azure", Icon: VscAzure, color: "#0089D6", lightColor: "#0067B8" },
  { label: "Azure DevOps", Icon: VscAzureDevops, color: "#3B82F6", lightColor: "#005A9E" },
  { label: "Docker", Icon: SiDocker, color: "#2496ED", lightColor: "#0D74CE" },
  { label: "Bicep", Icon: TbCloudCode, color: "#38BDF8", lightColor: "#0369A1" },
  { label: "PowerShell", Icon: VscTerminalPowershell, color: "#60A5FA", lightColor: "#1D4ED8" },
  { label: "SonarQube", Icon: SiSonarqubeserver, color: "#549DD0", lightColor: "#2C73A8" },
  { label: "Trivy", Icon: SiTrivy, color: "#818CF8", lightColor: "#3730A3" },
  { label: "HTML", Icon: SiHtml5, color: "#E34F26", lightColor: "#C73A16" },
  { label: "CSS", Icon: SiCss, color: "#38BDF8", lightColor: "#0369A1" },
  { label: "UI Design", Icon: SiFigma, color: "#F24E1E", lightColor: "#C9350D" },
];

function Founders() {
  const sectionRef = useSectionParallax(1.1);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const revealElements = section.querySelectorAll(
      ".founders-topline, .founders-heading, .founder-image, .founder-info, .founders-bottom"
    );

    const staggerGroups = section.querySelectorAll(
      ".founder-skills span, .founder-links a"
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");

            // Stagger skills and social links
            if (entry.target.classList.contains("founder-info")) {
              const items = entry.target.querySelectorAll(
                ".founder-skills span, .founder-links a"
              );

              items.forEach((item, index) => {
                item.style.transitionDelay = `${140 + index * 55}ms`;
                item.classList.add("is-visible");
              });
            }

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -4% 0px",
      }
    );

    revealElements.forEach((element) => observer.observe(element));

    const fallbackFrame = requestAnimationFrame(() => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.15) {
        revealElements.forEach((el) => el.classList.add("is-visible"));
        staggerGroups.forEach((el) => el.classList.add("is-visible"));
      }
    });

    if (prefersReducedMotion) {
      revealElements.forEach((element) =>
        element.classList.add("is-visible")
      );

      staggerGroups.forEach((element) =>
        element.classList.add("is-visible")
      );

      observer.disconnect();
      return () => cancelAnimationFrame(fallbackFrame);
    }

    return () => {
      cancelAnimationFrame(fallbackFrame);
      observer.disconnect();
    };
  }, [sectionRef]);

  return (
    <section
      className="founders-section"
      id="founders"
      ref={sectionRef}
    >
      {/* AMBIENT BACKGROUND */}

      <div className="founders-background" aria-hidden="true">
        <span className="founder-orb founder-orb-one"></span>
        <span className="founder-orb founder-orb-two"></span>
        <span className="founder-ring"></span>
      </div>

      {/* FLOATING FIREFLIES */}

      <Fireflies count={18} variant="founders" />

      {/* MAIN CONTENT */}

      <div className="founders-container">
        <div className="founders-topline">
          <span>03 / THE PEOPLE</span>
          <span>S-DEVWORKS STUDIO</span>
        </div>

        <div className="founders-heading">
          <h2>
            MEET THE MINDS
            <span>BEHIND THE WORK.</span>
          </h2>

          <p>
            Two developers. One vision.
            Building meaningful digital experiences
            through creativity and technology.
          </p>
        </div>

        <div className="founders-grid">

          {/* FOUNDER ONE */}

          <article className="founder-card founder-one">
            <div className="founder-image">
              <div className="founder-image-placeholder">
                <img
                  src={founderOne}
                  alt="MD. Sahabuddin — Co-Founder and Full-Stack Developer at S-DevWorks"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <span className="founder-number">01</span>
            </div>

            <div className="founder-info">
              <span className="founder-role">
                CO-FOUNDER / DEVELOPER
              </span>

              <h3>MD. Sahabuddin</h3>

              <p>
                Full-stack developer with a 9.24 CGPA (MCA), specialising in Java, 
                Python, C#, and ML-driven web apps. 
                From client builds to data-backed tools like an IPL win predictor, 
                I turn complex problems into fast, reliable software.
              </p>

              <div className="founder-skills">
                {founderOneSkills.map(({ label, Icon, color, lightColor }) => (
                  <span
                    key={label}
                    className="founder-skill-chip"
                    style={{
                      "--skill-color": color,
                      "--skill-color-light": lightColor,
                    }}
                  >
                    <Icon className="founder-skill-icon" aria-hidden="true" />
                    {label}
                  </span>
                ))}
              </div>

              <div className="founder-links">
                <a href="https://github.com/MdSahabuddin-code" target="_blank" rel="noreferrer">
                  GitHub <FaGithub aria-hidden="true" />
                </a>

                <a href="https://www.linkedin.com/in/md-sahabuddin-programmer" target="_blank" rel="noreferrer">
                  LinkedIn <FaLinkedin aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>

          {/* FOUNDER TWO */}

          <article className="founder-card founder-two">
            <div className="founder-image">
              <div className="founder-image-placeholder">
                <img
                  src={founderTwo}
                  alt="Debjit Das — Co-Founder and Developer at S-DevWorks"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <span className="founder-number">02</span>
            </div>

            <div className="founder-info">
              <span className="founder-role">
                CO-FOUNDER / DEVELOPER
              </span>

              <h3>Debjit Das</h3>

              <p>
                Focused on creating engaging interfaces,
                thoughtful user experiences and modern
                responsive applications.
              </p>

              <div className="founder-skills">
                {founderTwoSkills.map(({ label, Icon, color, lightColor }) => (
                  <span
                    key={label}
                    className="founder-skill-chip"
                    style={{
                      "--skill-color": color,
                      "--skill-color-light": lightColor,
                    }}
                  >
                    <Icon className="founder-skill-icon" aria-hidden="true" />
                    {label}
                  </span>
                ))}
              </div>

              <div className="founder-links">
                <a href="https://github.com/debjit-dev" target="_blank" rel="noreferrer">
                  GitHub <FaGithub aria-hidden="true" />
                </a>

                <a href="https://www.linkedin.com/in/debjit-das-007-sai" target="_blank" rel="noreferrer">
                  LinkedIn <FaLinkedin aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>

        </div>

        <div className="founders-bottom">
          <span>TWO DEVELOPERS. ONE VISION.</span>
          <span>BUILT WITH PURPOSE <FiArrowUpRight aria-hidden="true" /></span>
        </div>
      </div>
    </section>
  );
}

export default Founders;
