import SeoHead from "../components/SeoHead";
import AboutBackground from "../components/AboutBackground";
import AboutHero from "../section/about/AboutHero";
import OurStory from "../section/about/OurStory";
import Philosophy from "../section/about/Philosophy";
import HowWeWork from "../section/about/HowWeWork";
import WhatWeDo from "../section/about/WhatWeDo";
import OwnershipLeadership from "../section/about/OwnershipLeadership";
import CompanyTimeline from "../section/about/CompanyTimeline";
import AboutCta from "../section/about/AboutCta";

const aboutSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About S-DevWorks",
  description:
    "Learn about S-DevWorks, our founders MD. Sahabuddin and Debjit Das, engineering philosophy, collaborative development process, and studio timeline.",
};

function About() {
  return (
    <main className="about-page">
      <SeoHead
        title="About S-DevWorks | Our Story, Engineering Philosophy & Founders"
        description="Discover how co-founders MD. Sahabuddin and Debjit Das started S-DevWorks — combining clean UI design, modern web engineering, and disciplined execution."
        keywords="About S-DevWorks, MD Sahabuddin, Debjit Das, digital studio story, software engineering process, leadership"
        canonicalPath="/about"
        schema={aboutSchema}
      />
      <AboutBackground />
      <AboutHero />
      <OurStory />
      <Philosophy />
      <HowWeWork />
      <WhatWeDo />
      <OwnershipLeadership />
      <CompanyTimeline />
      <AboutCta />
    </main>
  );
}

export default About;