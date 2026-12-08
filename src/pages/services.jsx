
import SeoHead from "../components/SeoHead";
import AboutBackground from "../components/AboutBackground";
import ServicesHero from "../section/services/ServicesHero";
import ServicesOverview from "../section/services/ServicesOverview";
import WebAppDevelopment from "../section/services/WebAppDevelopment";
import ProductsAndAcademic from "../section/services/ProductsAndAcademic";
import ProcessContact from "../section/services/ProcessContact";

const servicesSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Web Design, Full-Stack Web Apps, Mobile Apps & Digital Products",
  provider: {
    "@type": "Organization",
    name: "S-DevWorks",
  },
  description:
    "Custom website design, React and full-stack web application engineering, cross-platform mobile apps, pre-built software products, and academic software systems.",
};

function Services() {
  return (
    <main className="services-page">
      <SeoHead
        title="Services | Custom Web Design, Web & App Development — S-DevWorks"
        description="Explore S-DevWorks development services: custom websites, full-stack React applications, mobile app development, ready-to-launch digital products, and academic engineering builds."
        keywords="web development services, custom website design, React application development, mobile app development, software studio services, academic projects"
        canonicalPath="/services"
        schema={servicesSchema}
      />
      <AboutBackground />
      <ServicesHero />
      <ServicesOverview />
      <WebAppDevelopment />
      <ProductsAndAcademic />
      <ProcessContact />
    </main>
  );
}

export default Services;
