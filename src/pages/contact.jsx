
import SeoHead from "../components/SeoHead";
import AboutBackground from "../components/AboutBackground";
import ContactHero from "../section/contact/ContactHero";
import ContactForm from "../section/contact/ContactForm";

const contactSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact S-DevWorks",
  description:
    "Start a web design, web app, mobile app, or custom software project with S-DevWorks.",
};

function Contact() {
  return (
    <main className="contact-page">
      <SeoHead
        title="Contact S-DevWorks | Start Your Web or App Development Project"
        description="Have a website, web application, mobile app, or academic software idea? Get in touch with S-DevWorks to discuss project scope, timelines, and custom engineering."
        keywords="contact S-DevWorks, hire web developers, request website quote, start software project, React developer contact"
        canonicalPath="/contact"
        schema={contactSchema}
      />
      <AboutBackground />

      <ContactHero />
      <ContactForm />
    </main>
  );
}

export default Contact;
