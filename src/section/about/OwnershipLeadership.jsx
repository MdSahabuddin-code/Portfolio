import { useEffect, useRef } from "react";

import Fireflies from "../../components/FireFlies";
import FounderCard from "./FounderCard";
import founderOneImage from "../../assets/Founders/1.jpeg";
import founderTwoImage from "../../assets/Founders/2.jpg";
import "../../styles/about/ownership-leadership.css";
import "../../styles/fireflies.css";

export const founders = [
  {
    initials: "MS",
    avatarSrc: founderOneImage,
    name: "MD. Sahabuddin",
    role: "CO-FOUNDER / DEVELOPER",
    linkedin: "https://www.linkedin.com",
    github: "https://github.com/MdSahabuddin-code",
    focus: "Product thinking & creative development",
    about:
      "Brings ideas, product thinking, and development together to create useful digital experiences with clarity, character, and purpose.",
    experience: [
      {
        year: "01",
        title: "Co-founded S-DevWorks",
        description: "Started building a studio where thoughtful ideas become practical digital products.",
      },
      {
        year: "02",
        title: "Built across the stack",
        description: "Works across interface, application, and delivery layers to keep the experience connected.",
      },
      {
        year: "03",
        title: "Design-led development",
        description: "Turns complex requirements into clear, approachable experiences for real users.",
      },
    ],
  },
  {
    initials: "DD",
    avatarSrc: founderTwoImage,
    name: "Debjit Das",
    role: "CO-FOUNDER / DEVELOPER",
    linkedin: "https://www.linkedin.com/in/debjit-das-007-sai",
    github: "https://github.com/debjit-dev",
    focus: "Technical strategy & reliable systems",
    about:
      "Co-founder of S-DevWorks, a technology studio that turns business ideas into dependable digital products. We lead the technical vision, from architecture to delivery, so every solution is built to scale, stay secure, and keep delivering value long after launch.",
    experience: [
      {
        year: "01",
        title: "Co-founded S-DevWorks",
        description:
          "Joined a shared ambition to build meaningful opportunities through technology and collaboration.",
      },
      {
        year: "02",
        title: "Backend and API engineering",
        description:
          "Designs and builds Node.js APIs and data flows backed by MongoDB and MySQL, with React.js frontends and a complete MERN stack project, all built with future maintenance in mind.",
      },
      {
        year: "03",
        title: "Containerized cloud deployments",
        description:
          "Runs Dockerized apps on Azure Container Apps with HTTP and Service Bus (KEDA) autoscaling, so services scale with real demand.",
      },
      {
        year: "04",
        title: "CI/CD with built-in quality and security",
        description:
          "Builds Azure DevOps YAML pipelines for build, test, and deployment, with Trivy vulnerability scanning and SonarQube analysis, so work performs beyond the first demo.",
      },
      {
        year: "05",
        title: "Infrastructure as Code",
        description:
          "Provisions Azure environments (DEV, SQA, UAT, PRD) with Bicep, including Application Insights monitoring, and documents release and rollback runbooks for safe, repeatable delivery.",
      },
      {
        year: "06",
        title: "SharePoint development",
        description:
          "Delivers SharePoint solutions that streamline internal workflows and collaboration, tailored to how each business actually works.",
      },
    ],
  },
];

function OwnershipLeadership() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("ownership-leadership-visible");
          observer.unobserve(section);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="ownership-leadership" ref={sectionRef}>
      <Fireflies count={18} variant="founders" />

      <div className="ownership-leadership-container">
        <header className="ownership-leadership-header">
          <div className="ownership-leadership-eyebrow">
            <span className="ownership-leadership-eyebrow-dot" aria-hidden="true" />
            <span>06 / OWNERSHIP &amp; LEADERSHIP</span>
          </div>
          <h2>
            The Founders &amp; Owners
            <br />
            <em>Behind S-DevWorks.</em>
          </h2>
          <p>
            S-DevWorks is built and operated by its founders. Every project receives
            direct attention from the people responsible for the thinking, design,
            development, and delivery.
          </p>
        </header>

        <div className="founder-card-grid">
          {founders.map((founder) => (
            <FounderCard founder={founder} key={founder.name} />
          ))}
        </div>
      </div>

      <div className="ownership-leadership-number" aria-hidden="true">
        06
      </div>
    </section>
  );
}

export default OwnershipLeadership;
