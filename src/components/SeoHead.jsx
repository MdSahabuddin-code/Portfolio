import { useEffect } from "react";

function upsertMeta(selector, attributes) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    document.head.appendChild(tag);
  }
  Object.entries(attributes).forEach(([key, value]) => {
    tag.setAttribute(key, value);
  });
}

function upsertLink(rel, href) {
  let link = document.head.querySelector(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", rel);
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

/**
 * Updates document title, SEO meta tags, Open Graph/Twitter cards,
 * canonical URL, robots directive, and optional JSON-LD structured data per route.
 */
function SeoHead({
  title,
  description,
  keywords,
  canonicalPath = "/",
  ogType = "website",
  robots = "index, follow",
  schema,
}) {
  useEffect(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://sdevworks.com";
    const canonicalUrl = `${origin}${canonicalPath}`;
    const ogImageUrl = `${origin}/og-image.jpg`;

    if (title) {
      document.title = title;
      upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
      upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
    }

    if (description) {
      upsertMeta('meta[name="description"]', { name: "description", content: description });
      upsertMeta('meta[property="og:description"]', {
        property: "og:description",
        content: description,
      });
      upsertMeta('meta[name="twitter:description"]', {
        name: "twitter:description",
        content: description,
      });
    }

    if (keywords) {
      upsertMeta('meta[name="keywords"]', { name: "keywords", content: keywords });
    }

    upsertMeta('meta[name="robots"]', { name: "robots", content: robots });
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: ogType });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: ogImageUrl });
    upsertMeta('meta[property="og:site_name"]', {
      property: "og:site_name",
      content: "S-DevWorks",
    });
    upsertMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary_large_image",
    });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: ogImageUrl });

    upsertLink("canonical", canonicalUrl);

    const schemaId = "sdevworks-page-schema";
    let scriptEl = document.getElementById(schemaId);
    if (schema) {
      if (!scriptEl) {
        scriptEl = document.createElement("script");
        scriptEl.type = "application/ld+json";
        scriptEl.id = schemaId;
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(schema);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [title, description, keywords, canonicalPath, ogType, robots, schema]);

  return null;
}

export default SeoHead;
