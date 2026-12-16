import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { IoCloseOutline, IoOpenOutline } from "react-icons/io5";

import projectOneImg from "../../assets/projects-img/1.webp";
import projectTwoImg from "../../assets/projects-img/2.webp";
import projectThreeImg from "../../assets/projects-img/3.webp";
import {
  applicationDevelopmentPreviewSvg,
  customSoftwareDashboardSvg,
  webDevelopmentPreviewSvg,
} from "./serviceShowcaseVisuals";

import "../../styles/oktoberfest.css";

// Core visuals matching "From Digital Ideas To Real-World Solutions."
const SPLIT_SHOWCASE_IMAGES = [
  {
    src: webDevelopmentPreviewSvg,
    alt: "Web Development studio interface preview",
  },
  {
    src: applicationDevelopmentPreviewSvg,
    alt: "Application Development mobile dashboard preview",
  },
  {
    src: customSoftwareDashboardSvg,
    alt: "Custom Software Development admin dashboard preview",
  },
];

// Replace image and data entries below when connecting dynamic project showcases.
const SERVICE_SHOWCASE_CARDS = [
  {
    id: "modal1",
    number: "01",
    tag: "WEB ARCHITECTURE",
    title: "Web Development",
    image: webDevelopmentPreviewSvg,
    items: [
      "Design and develop responsive business websites, portfolios, and enterprise web portals tailored to your brand.",
      "Build full-stack MERN and modern React web applications with clean architecture and responsive 320px-to-16K layouts.",
      "Deliver fast performance, SEO readiness, and maintainable codebases built for long-term growth.",
    ],
  },
  {
    id: "modal2",
    number: "02",
    tag: "MOBILE & CROSS-PLATFORM",
    title: "Application Development",
    image: applicationDevelopmentPreviewSvg,
    items: [
      "Create intuitive Android, iOS, desktop, and cross-platform applications designed around how real teams work.",
      "Focus on crisp user flows, real-time overview screens, and reliable offline-resilient experiences.",
      "Connect mobile and desktop clients seamlessly with secure backend APIs and live synchronization.",
    ],
  },
  {
    id: "modal3",
    number: "03",
    tag: "BUSINESS AUTOMATION",
    title: "Custom Software Dashboard",
    image: customSoftwareDashboardSvg,
    items: [
      "Engineer tailored business dashboards for inventory control, billing, invoicing, POS, and employee workflows.",
      "Provide role-based admin panels with live sales metrics, order tracking, and actionable visual analytics.",
      "Automate repetitive daily operations so teams can manage business data cleanly in one place.",
    ],
  },
  {
    id: "modal4",
    number: "04",
    tag: "INDUSTRIAL & CORPORATE",
    title: "Business & Industrial Web",
    image: projectOneImg,
    items: [
      "Deliver authoritative digital platforms and structured product catalogues for industrial and commercial businesses.",
      "Combine structured inquiry routing, responsive showcase layouts, and streamlined backend content management.",
    ],
  },
  {
    id: "modal5",
    number: "05",
    tag: "RETAIL & CONVERSION",
    title: "E-Commerce Experiences",
    image: projectTwoImg,
    items: [
      "Craft elevated online shopping storefronts with visual storytelling, effortless discovery, and conversion-focused checkout.",
      "Integrate order tracking, product filtering, and automated notifications for smooth retail operations.",
    ],
  },
  {
    id: "modal6",
    number: "06",
    tag: "CLOUD & FULL-STACK",
    title: "Digital Platforms & Cloud",
    image: projectThreeImg,
    items: [
      "Architect scalable REST APIs, database-driven systems, and containerized cloud deployments on Azure and modern infrastructure.",
      "Include CI/CD automation, monitoring, and structured release workflows so products perform reliably beyond launch.",
    ],
  },
];

function OktoberfestSection() {
  const [activeModalId, setActiveModalId] = useState(null);

  const activeModal =
    SERVICE_SHOWCASE_CARDS.find((card) => card.id === activeModalId) || null;

  useEffect(() => {
    if (!activeModal) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveModalId(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeModal]);

  return (
    <section
      className="okt-section"
      aria-label="S-DevWorks Digital Solutions & Services"
    >
      <div id="okt-intro" className="okt-intro">
        <div className="okt-info">
          <div className="okt-eyebrow">
            <span className="okt-eyebrow-dot" aria-hidden="true" />
            <span>03 / DIGITAL CAPABILITIES</span>
          </div>
          <h1>Digital Solutions</h1>
          <p>
            From responsive websites and cross-platform applications to custom
            business software dashboards, S-DevWorks turns ideas into dependable
            digital products engineered to scale and perform. Here&apos;s what
            we craft:
          </p>
          <a href="#okt-content" className="okt-button okt-explore">
            <span className="okt-button-inner">
              <span className="okt-button-text">Explore</span>
            </span>
          </a>
        </div>

        <div className="okt-split-beer">
          {SPLIT_SHOWCASE_IMAGES.map((item) => (
            <img
              key={item.alt}
              className="okt-beer"
              src={item.src}
              alt={item.alt}
            />
          ))}
        </div>
      </div>

      <div id="okt-content" className="okt-content">
        {SERVICE_SHOWCASE_CARDS.map((card) => (
          <div className="okt-card" key={card.id}>
            <img className="okt-card-img" src={card.image} alt={card.title} />
            <div className="okt-title">
              <div className="okt-title-meta">
                <span className="okt-card-num">{card.number}</span>
                <span className="okt-card-tag">{card.tag}</span>
              </div>
              <h2>{card.title}</h2>
            </div>
            <div className="okt-more">
              <button
                type="button"
                className="okt-modal-open"
                data-modal={card.id}
                onClick={() => setActiveModalId(card.id)}
              >
                <span>more</span>
                <IoOpenOutline className="okt-open-icon" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="okt-footer">
        <p>
          Ready to turn your digital ideas into real-world solutions? Partner
          with S-DevWorks for custom web platforms, applications, and software
          dashboards built to deliver lasting value.
        </p>
      </div>

      {activeModal &&
        createPortal(
          <div
            className="okt-modal"
            id={activeModal.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`okt-modal-title-${activeModal.id}`}
            onClick={() => setActiveModalId(null)}
          >
            <div
              className="okt-modal-content"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="okt-modal-header">
                <div className="okt-modal-heading-group">
                  <span className="okt-modal-badge">
                    {activeModal.number} · {activeModal.tag}
                  </span>
                  <span
                    className="okt-modal-title-text"
                    id={`okt-modal-title-${activeModal.id}`}
                  >
                    {activeModal.title}
                  </span>
                </div>
                <button
                  type="button"
                  className="okt-modal-close"
                  onClick={() => setActiveModalId(null)}
                  aria-label="Close modal"
                >
                  <IoCloseOutline
                    className="okt-close-icon"
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="okt-modal-body">
                <img src={activeModal.image} alt={activeModal.title} />
                <ul>
                  {activeModal.items.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>

              <div className="okt-modal-footer">
                <button
                  type="button"
                  className="okt-button okt-close-btn okt-modal-close"
                  onClick={() => setActiveModalId(null)}
                >
                  <span className="okt-button-inner">
                    <span className="okt-button-text">Close</span>
                  </span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}

export default OktoberfestSection;
