
import projectOneImg from "../assets/projects-img/1.webp";
import projectTwoImg from "../assets/projects-img/2.webp";
import projectThreeImg from "../assets/projects-img/3.webp";

const projectsData = [
  {
    id: 1,
    title: "STANDARD METAL COMPANY",
    subtitle: "Industrial Business Website",
    category: "Web Development",
    year: "2025",
    description:
      "A professional digital presence for an industrial manufacturing company, featuring a product catalogue, responsive layouts, and a dedicated management interface.",
    technologies: ["HTML", "CSS", "JavaScript", "PHP", "MySQL"],
    developedBy: ["Md Sahabuddin"],
    githubUrl: "",
    youtubeUrl: "",
    thumbnail: projectOneImg,
    featured: true,
  },
  {
    id: 2,
    title: "AURELIA",
    subtitle: "Luxury E-Commerce Experience",
    category: "Web Development",
    year: "2025",
    description:
      "A premium shopping experience with elegant visual storytelling and a refined interface.",
    technologies: ["React", "JavaScript", "CSS"],
    developedBy: ["S-DevWorks"],
    githubUrl: "",
    youtubeUrl: "",
    thumbnail: projectTwoImg,
    featured: false,
  },
  {
    id: 3,
    title: "NEXORA",
    subtitle: "Modern Digital Platform",
    category: "Web Development",
    year: "2025",
    description:
      "A modern digital platform concept focused on clean interactions and an intuitive user experience.",
    technologies: ["React", "JavaScript", "CSS"],
    developedBy: ["S-DevWorks"],
    githubUrl: "",
    youtubeUrl: "",
    thumbnail: projectThreeImg,
    featured: false,
  },
];

export default projectsData;
