
import SeoHead from "../components/SeoHead";
import HeroSection from "../section/home/HeroSection";
import StudioIntro from "../section/home/StudioIntro";
import Founders from "../section/home/Founders";
import FeaturedProjects from "../section/home/FeaturedProjects";
import OktoberfestSection from "../section/home/OktoberfestSection";
import ClientShelfSection from "../section/home/ClientShelfSection";
import ContactCTA from "../section/home/ContactCTA";

const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "S-DevWorks",
      url: "https://sdevworks.com",
      description:
        "Independent digital development studio by MD. Sahabuddin and Debjit Das specializing in custom web design, React applications, mobile apps, and scalable software.",
      founder: [
        { "@type": "Person", name: "MD. Sahabuddin" },
        { "@type": "Person", name: "Debjit Das" },
      ],
    },
    {
      "@type": "WebSite",
      name: "S-DevWorks",
      url: "https://sdevworks.com",
    },
  ],
};

const Home = () => {
  return (
    <main className="home-page">
      <SeoHead
        title="S-DevWorks | Custom Web Design, Full-Stack & App Development Studio"
        description="S-DevWorks is an independent software and web development studio by MD. Sahabuddin and Debjit Das building high-performance websites, React web apps, mobile apps, and tailored digital products."
        keywords="S-DevWorks, web design studio, custom web development, React web apps, full-stack developers, mobile app development, UI UX design"
        canonicalPath="/"
        schema={homeSchema}
      />
      <HeroSection />
      <StudioIntro />
      <OktoberfestSection />
      <FeaturedProjects />
      <Founders />
      <ClientShelfSection />
      <ContactCTA />
    </main>
  );
};

export default Home;
