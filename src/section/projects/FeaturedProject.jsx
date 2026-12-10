
import { useEffect, useRef, useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";

import Fireflies from "../../components/FireFlies";

import {
  getPublicProjects,
  getProjectImageUrl,
} from "../../services/projectService";

import "../../styles/projects/featured-projects.css";

// ========================================
// FORMAT PROJECT DATA
// ========================================

function formatProject(project) {
  const imagePath =
    project.thumbnail ||
    project.images?.[0] ||
    "";

  const createdDate = project.createdAt
    ? new Date(project.createdAt)
    : null;

  const year =
    createdDate && !Number.isNaN(createdDate.getTime())
      ? createdDate.getFullYear()
      : "";

  return {
    ...project,
    id: project._id || project.slug,
    title: project.title || "Untitled Project",
    subtitle: project.subtitle || "",
    category: project.category || "SELECTED WORK",
    year,
    description: project.description || "",
    technologies: Array.isArray(project.technologies)
      ? project.technologies
      : [],
    developers: Array.isArray(project.developers)
      ? project.developers
      : [],
    thumbnail: getProjectImageUrl(imagePath),
  };
}

// ========================================
// FEATURED PROJECT
// ========================================

function FeaturedProject({ onProjectClick }) {
  const sectionRef = useRef(null);

  const [featuredProject, setFeaturedProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // ========================================
  // FETCH FEATURED PROJECT FROM BACKEND
  // ========================================

  useEffect(() => {
    let isMounted = true;

    async function loadFeaturedProject() {
      try {
        const projects = await getPublicProjects();

        const featured = projects.find(
          (project) =>
            project.featured === true &&
            project.published === true
        );

        if (isMounted && featured) {
          setFeaturedProject(formatProject(featured));
        }
      } catch (error) {
        console.error(
          "Failed to load featured project:",
          error
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadFeaturedProject();

    return () => {
      isMounted = false;
    };
  }, []);

  // ========================================
  // SECTION REVEAL ANIMATION
  // ========================================

  useEffect(() => {
    const section = sectionRef.current;

    // Wait until the featured project is loaded
    // and the section exists in the DOM.
    if (!section || !featuredProject) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("featured-project-visible");
          observer.unobserve(section);
        }
      },
      {
        threshold: 0.2,
      }
    );

    observer.observe(section);

    // Handle sections already inside the viewport.
    const rect = section.getBoundingClientRect();

    if (
      rect.top < window.innerHeight &&
      rect.bottom > 0
    ) {
      section.classList.add("featured-project-visible");
      observer.unobserve(section);
    }

    return () => observer.disconnect();

  }, [featuredProject]);

  // ========================================
  // LOADING / EMPTY STATE
  // ========================================

  if (isLoading || !featuredProject) {
    return null;
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <section
      className="featured-project-section"
      ref={sectionRef}
    >
      {/* Decorative particles */}
      <Fireflies count={16} variant="projects" />

      <div className="featured-project-container">

        {/* Section heading */}
        <div className="featured-project-heading">
          <div className="featured-project-label">
            <span>02</span>
            <span className="featured-heading-line" />
            <span>FEATURED PROJECT</span>
          </div>

          <p>
            A closer look at the work
            that defines our approach.
          </p>
        </div>

        {/* Featured project */}
        <div className="featured-project-layout">

          {/* Project image */}
          <div className="featured-project-image-wrapper">
            {featuredProject.thumbnail && (
              <img
                src={featuredProject.thumbnail}
                alt={`${featuredProject.title} preview`}
                className="featured-project-image"
                loading="lazy"
                decoding="async"
              />
            )}

            <div className="featured-image-overlay" />

            <span className="featured-image-index">
              01 / FEATURED
            </span>

            <button
              type="button"
              className="featured-image-open"
              onClick={() => onProjectClick?.(featuredProject)}
              aria-label={`View details for ${featuredProject.title}`}
            >
              <FiArrowUpRight aria-hidden="true" />
            </button>
          </div>

          {/* Project information */}
          <div className="featured-project-information">

            <span className="featured-project-category">
              {featuredProject.category}
              {featuredProject.year
                ? ` — ${featuredProject.year}`
                : ""}
            </span>

            <h2>{featuredProject.title}</h2>

            {featuredProject.subtitle && (
              <h3>{featuredProject.subtitle}</h3>
            )}

            <p className="featured-project-description">
              {featuredProject.description}
            </p>

            {/* Technologies */}
            <div className="featured-project-technologies">
              {featuredProject.technologies.map((technology) => (
                <span key={technology}>
                  {technology}
                </span>
              ))}
            </div>

            {/* Explore button */}
            <button
              type="button"
              className="featured-project-link"
              onClick={() => onProjectClick?.(featuredProject)}
            >
              EXPLORE PROJECT

              <span>
                <FiArrowUpRight aria-hidden="true" />
              </span>
            </button>

          </div>
        </div>

        {/* Bottom details */}
        <div className="featured-project-bottom">
          <span>SELECTED WORK / S-DEVWORKS</span>
          <span>{featuredProject.year}</span>
        </div>

      </div>
    </section>
  );
}

export default FeaturedProject;
