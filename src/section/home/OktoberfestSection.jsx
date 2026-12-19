
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { IoCloseOutline, IoOpenOutline } from "react-icons/io5";

import Fireflies from "../../components/FireFlies";
import ServiceIllustration from "../../components/ServiceIllustration";

import "../../styles/oktoberfest.css";
import "../../styles/fireflies.css";
import "../../styles/service-illustrations.css";

// ========================================
// INTRODUCTION SHOWCASE ILLUSTRATIONS
// ========================================

const SPLIT_SHOWCASE_IMAGES = [
  {
    type: "web",
    alt: "Responsive website design illustration",
  },
  {
    type: "app",
    alt: "Mobile application interface illustration",
  },
  {
    type: "dashboard",
    alt: "Custom business software dashboard illustration",
  },
];

// ========================================
// SERVICE SHOWCASE CARDS
// ========================================

const SERVICE_SHOWCASE_CARDS = [
  {
    id: "modal1",
    number: "01",
    tag: "WEB ARCHITECTURE",
    title: "Web Development",
    visual: "web",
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
    visual: "app",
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
    visual: "dashboard",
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
    visual: "industrial",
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
    visual: "ecommerce",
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
    visual: "cloud",
    items: [
      "Architect scalable REST APIs, database-driven systems, and containerized cloud deployments on Azure and modern infrastructure.",
      "Include CI/CD automation, monitoring, and structured release workflows so products perform reliably beyond launch.",
    ],
  },
];

// ========================================
// OKTOBERFEST SECTION
// ========================================

function OktoberfestSection() {
  const [activeModalId, setActiveModalId] = useState(null);

  const activeModal =
    SERVICE_SHOWCASE_CARDS.find((card) => card.id === activeModalId) || null;

  // ========================================
  // OPEN MODAL
  // ========================================

  const openModal = (cardId) => {
    setActiveModalId(cardId);
  };

  // ========================================
  // CLOSE MODAL
  // ========================================

  const closeModal = () => {
    setActiveModalId(null);
  };

  // ========================================
  // MODAL KEYBOARD & BODY SCROLL HANDLING
  // ========================================

  useEffect(() => {
    if (!activeModal) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeModal();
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

  // ========================================
  // CARD KEYBOARD INTERACTION
  // ========================================

  const handleCardKeyDown = (event, cardId) => {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openModal(cardId);
    }
  };

  return (
    <section
      className="okt-section"
      aria-label="S-DevWorks Digital Solutions & Services"
    >
      {/* ========================================
          BACKGROUND FIREFLY ANIMATION
      ======================================== */}

      <Fireflies count={18} variant="founders" />

      {/* ========================================
          INTRODUCTION SECTION
      ======================================== */}

      <div className="okt-intro" id="okt-intro">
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

        {/* Introduction CSS Illustrations */}

        <div className="okt-split-beer">
          {SPLIT_SHOWCASE_IMAGES.map((item) => (
            <ServiceIllustration
              key={item.type}
              type={item.type}
              className="okt-beer"
            />
          ))}
        </div>
      </div>

      {/* ========================================
          SERVICE SHOWCASE CARDS
      ======================================== */}

      <div className="okt-content" id="okt-content">
        {SERVICE_SHOWCASE_CARDS.map((card) => (
          <div
            className="okt-card"
            key={card.id}
            role="button"
            tabIndex={0}
            onClick={() => openModal(card.id)}
            onKeyDown={(event) => handleCardKeyDown(event, card.id)}
            aria-label={`View details about ${card.title}`}
            aria-haspopup="dialog"
          >
            {/* Service CSS Illustration */}

            <ServiceIllustration
              type={card.visual}
              className="okt-card-img"
            />

            {/* Card Title */}

            <div className="okt-title">
              <div className="okt-title-meta">
                <span className="okt-card-num">{card.number}</span>
                <span className="okt-card-tag">{card.tag}</span>
              </div>

              <h2>{card.title}</h2>
            </div>

            {/* CARD ACTION BUTTON */}

            <div className="okt-more">
              <button
                type="button"
                className="okt-modal-open"
                onClick={(event) => {
                  event.stopPropagation();
                  openModal(card.id);
                }}
                aria-label={`View details about ${card.title}`}
                aria-haspopup="dialog"
              >
                <span>View Details</span>

                <IoOpenOutline
                  className="okt-open-icon"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ========================================
          SECTION FOOTER
      ======================================== */}

      <div className="okt-footer">
        <p>
          Ready to turn your digital ideas into real-world solutions? Partner
          with S-DevWorks for custom web platforms, applications, and software
          dashboards built to deliver lasting value.
        </p>
      </div>

      {/* ========================================
          SERVICE DETAILS MODAL
      ======================================== */}

      {activeModal &&
        createPortal(
          <div
            className="okt-modal"
            id={activeModal.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`okt-modal-title-${activeModal.id}`}
            onClick={closeModal}
          >
            <div
              className="okt-modal-content"
              onClick={(event) => event.stopPropagation()}
            >
              {/* Modal Header */}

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
                  onClick={closeModal}
                  aria-label="Close modal"
                >
                  <IoCloseOutline
                    className="okt-close-icon"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Modal Body */}

              <div className="okt-modal-body">
                <ServiceIllustration
                  type={activeModal.visual}
                  className="okt-modal-visual"
                />

                <ul>
                  {activeModal.items.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>

              {/* Modal Footer */}

              <div className="okt-modal-footer">
                <button
                  type="button"
                  className="okt-button okt-close-btn okt-modal-close"
                  onClick={closeModal}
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
