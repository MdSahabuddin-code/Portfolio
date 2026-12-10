
import SeoHead from "../components/SeoHead";
import ProjectsBackground from "../components/ProjectsBackground";

import ProjectsHero from "../section/projects/ProjectsHero";
import FeaturedProject from "../section/projects/FeaturedProject";
import ProjectCollection from "../section/projects/ProjectCollection";

const projectsSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Projects & Case Studies | S-DevWorks",
  description:
    "Explore selected websites, web applications, e-commerce platforms, and digital engineering case studies built by S-DevWorks.",
};

function Projects() {
  return (
    <main className="projects-page">
      <SeoHead
        title="Projects & Portfolio | S-DevWorks Web & App Case Studies"
        description="Browse S-DevWorks featured projects including Standard Metal Company, Aurelia, Noiré, and Nexora — custom web applications, e-commerce, and interactive digital platforms."
        keywords="S-DevWorks projects, web development portfolio, React case studies, Standard Metal Company, Aurelia, Nexora, UI UX portfolio"
        canonicalPath="/projects"
        schema={projectsSchema}
      />
      <ProjectsBackground />

      <ProjectsHero />
      <FeaturedProject />
      <ProjectCollection />
    </main>
  );
}

export default Projects;
