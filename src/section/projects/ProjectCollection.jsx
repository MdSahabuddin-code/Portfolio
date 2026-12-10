
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiArrowUpRight,
  FiCheck,
  FiChevronDown,
  FiSearch,
  FiX,
} from "react-icons/fi";

import {
  getPublicProjects,
  getPublicCategories,
  getProjectImageUrl,
} from "../../services/projectService";

import "../../styles/projects/project-collection.css";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "az", label: "A – Z" },
];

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
    description: project.description || "",
    category: project.category || "Uncategorised",
    year,
    technologies: Array.isArray(project.technologies)
      ? project.technologies
      : [],
    developers: Array.isArray(project.developers)
      ? project.developers
      : [],
    thumbnail: getProjectImageUrl(imagePath),
  };
}

function ProjectCollection({ onProjectClick }) {
  const sectionRef = useRef(null);
  const sortMenuRef = useRef(null);

  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [activeCategory, setActiveCategory] = useState("All Projects");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [isSortOpen, setIsSortOpen] = useState(false);

  // Fetch published projects and active categories.
  useEffect(() => {
    let isMounted = true;

    async function loadProjectData() {
      setIsLoading(true);
      setLoadError("");

      const [projectsResult, categoriesResult] =
        await Promise.allSettled([
          getPublicProjects(),
          getPublicCategories(),
        ]);

      if (!isMounted) return;

      if (projectsResult.status === "fulfilled") {
        const publishedProjects = projectsResult.value
          .filter((project) => project.published === true)
          .map(formatProject);

        setProjects(publishedProjects);
      } else {
        console.error(
          "Failed to load projects:",
          projectsResult.reason
        );

        setLoadError(
          "Unable to load projects right now. Please try again later."
        );
      }

      if (categoriesResult.status === "fulfilled") {
        const activeCategories = categoriesResult.value
          .filter((category) => category.isActive === true)
          .map((category) => category.name)
          .filter(
            (name) =>
              typeof name === "string" && name.trim().length > 0
          );

        setCategories(activeCategories);
      } else {
        console.error(
          "Failed to load categories:",
          categoriesResult.reason
        );
      }

      setIsLoading(false);
    }

    loadProjectData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Reveal the collection when it enters the viewport.
  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("collection-visible");
          observer.unobserve(section);
        }
      },
      { threshold: 0.04 }
    );

    observer.observe(section);

    const rect = section.getBoundingClientRect();

    if (rect.top < window.innerHeight && rect.bottom > 0) {
      section.classList.add("collection-visible");
    }

    return () => observer.disconnect();
  }, []);

  // Close sort dropdown on outside click or Escape.
  useEffect(() => {
    if (!isSortOpen) return;

    const handlePointerDown = (event) => {
      if (
        sortMenuRef.current &&
        !sortMenuRef.current.contains(event.target)
      ) {
        setIsSortOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsSortOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSortOpen]);

  // Use active categories from the backend.
  const categoryOptions = useMemo(
    () => ["All Projects", ...categories],
    [categories]
  );

  // Search, filter and sort projects.
  const filteredProjects = useMemo(() => {
    let result = [...projects];

    if (activeCategory !== "All Projects") {
      result = result.filter(
        (project) => project.category === activeCategory
      );
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();

      result = result.filter((project) => {
        const searchableContent = [
          project.title,
          project.subtitle,
          project.description,
          project.category,
          ...project.technologies,
          ...project.developers,
        ]
          .join(" ")
          .toLowerCase();

        return searchableContent.includes(query);
      });
    }

    if (sortOrder === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
    } else if (sortOrder === "oldest") {
      result.sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime()
      );
    } else if (sortOrder === "az") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [projects, activeCategory, searchQuery, sortOrder]);

  return (
    <section
      className="project-collection-section"
      id="project-collection"
      ref={sectionRef}
    >
      <div className="project-collection-container">

        <div className="collection-heading collection-reveal">
          <div className="collection-eyebrow">
            <span className="collection-eyebrow-dot" aria-hidden="true" />
            <span>03</span>
            <span className="collection-heading-line" />
            <span>THE COLLECTION</span>
          </div>

          <h2>
            Explore Our <span>Work.</span>
          </h2>

          <p>
            A collection of ideas, experiences, and digital
            solutions crafted with purpose.
          </p>
        </div>

        <div className="collection-controls collection-reveal">

          <div className="collection-search-wrapper">
            <span className="collection-search-icon" aria-hidden="true">
              <FiSearch />
            </span>

            <input
              type="search"
              placeholder="Search projects, technologies..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search projects"
            />

            {searchQuery && (
              <button
                type="button"
                className="collection-clear-search"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <FiX aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="collection-toolbar">

            <div
              className="collection-categories"
              role="group"
              aria-label="Project categories"
            >
              {categoryOptions.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={
                    activeCategory === category
                      ? "collection-category active"
                      : "collection-category"
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="collection-sort" ref={sortMenuRef}>
              <span
                id="project-sort-label"
                className="collection-sort-label"
              >
                SORT BY
              </span>

              <div
                className={`collection-select-wrap ${
                  isSortOpen ? "is-open" : ""
                }`}
              >
                <button
                  type="button"
                  id="project-sort"
                  className="collection-sort-trigger"
                  aria-haspopup="listbox"
                  aria-expanded={isSortOpen}
                  aria-labelledby="project-sort-label project-sort"
                  onClick={() => setIsSortOpen((open) => !open)}
                >
                  <span>
                    {
                      SORT_OPTIONS.find(
                        (option) => option.value === sortOrder
                      )?.label
                    }
                  </span>

                  <span
                    className="collection-select-chevron"
                    aria-hidden="true"
                  >
                    <FiChevronDown />
                  </span>
                </button>

                {isSortOpen && (
                  <ul
                    className="collection-sort-menu"
                    role="listbox"
                    aria-labelledby="project-sort-label"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <li key={option.value} role="none">
                        <button
                          type="button"
                          role="option"
                          aria-selected={sortOrder === option.value}
                          className={
                            sortOrder === option.value
                              ? "collection-sort-option is-selected"
                              : "collection-sort-option"
                          }
                          onClick={() => {
                            setSortOrder(option.value);
                            setIsSortOpen(false);
                          }}
                        >
                          <span>{option.label}</span>

                          {sortOrder === option.value && (
                            <FiCheck aria-hidden="true" />
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

          </div>
        </div>

        <div className="collection-results-info collection-reveal">
          <span>
            {isLoading
              ? "LOADING PROJECTS..."
              : `SHOWING ${filteredProjects.length} PROJECT${
                  filteredProjects.length !== 1 ? "S" : ""
                }`}
          </span>

          <span>SELECTED WORK / S-DEVWORKS</span>
        </div>

        {isLoading ? (
          <div className="collection-empty-state">
            <span>LOADING PROJECTS</span>
            <p>Please wait while we load our work.</p>
          </div>
        ) : loadError ? (
          <div className="collection-empty-state">
            <span>UNABLE TO LOAD PROJECTS</span>
            <p>{loadError}</p>
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="project-collection-grid">

            {filteredProjects.map((project, index) => (
              <article
                className="collection-project-card"
                key={project.id}
                style={{ "--card-index": index }}
              >
                <div className="collection-project-image">
                  {project.thumbnail && (
                    <img
                      src={project.thumbnail}
                      alt={`${project.title} preview`}
                      loading="lazy"
                      decoding="async"
                    />
                  )}

                  <div className="collection-project-overlay" />

                  <span className="collection-project-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <button
                    type="button"
                    className="collection-project-open"
                    onClick={() => onProjectClick?.(project)}
                    aria-label={`View ${project.title}`}
                  >
                    <FiArrowUpRight aria-hidden="true" />
                  </button>
                </div>

                <div className="collection-project-information">

                  <div className="collection-project-meta">
                    <span>{project.category}</span>
                    <span>{project.year}</span>
                  </div>

                  <h3>{project.title}</h3>

                  {project.subtitle && (
                    <p>{project.subtitle}</p>
                  )}

                  <div className="collection-project-technologies">
                    {project.technologies.slice(0, 4).map((technology) => (
                      <span key={technology}>
                        {technology}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="collection-project-details shine-btn"
                    onClick={() => onProjectClick?.(project)}
                  >
                    <span>VIEW PROJECT</span>

                    <span
                      className="collection-project-details-arrow"
                      aria-hidden="true"
                    >
                      <FiArrowUpRight />
                    </span>
                  </button>

                </div>
              </article>
            ))}

          </div>
        ) : (
          <div className="collection-empty-state">
            <span>NO PROJECTS FOUND</span>

            <p>
              Try another search term or category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All Projects");
              }}
            >
              CLEAR FILTERS
            </button>
          </div>
        )}

      </div>
    </section>
  );
}

export default ProjectCollection;
