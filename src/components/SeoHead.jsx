
import { useEffect, useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

// ========================================
// META TAG HELPER
// ========================================

function upsertMeta(selector, attributes) {
  let tag = document.head.querySelector(selector);

  if (!tag) {
    tag = document.createElement("meta");
    document.head.appendChild(tag);
  }

  Object.entries(attributes).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      tag.setAttribute(key, String(value));
    }
  });
}

// ========================================
// LINK HELPER
// ========================================

function upsertLink(rel, href) {
  let link = document.head.querySelector(`link[rel="${rel}"]`);

  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", rel);
    document.head.appendChild(link);
  }

  link.setAttribute("href", href);
}

// ========================================
// SEO HEAD
// ========================================

function SeoHead({
  title,
  description,
  keywords,
  canonicalPath = "/",
  ogType = "website",
  robots,
  schema,
}) {
  const [globalSEO, setGlobalSEO] = useState(null);

  // ========================================
  // FETCH GLOBAL SEO SETTINGS
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    const fetchGlobalSEO = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/seo/public`,
          {
            method: "GET",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Unable to retrieve global SEO settings.");
        }

        const result = await response.json();

        if (result.success && result.data) {
          setGlobalSEO(result.data);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Global SEO fetch error:", error);
        }
      }
    };

    fetchGlobalSEO();

    return () => {
      controller.abort();
    };
  }, []);

  // ========================================
  // UPDATE DOCUMENT SEO
  // ========================================

  useEffect(() => {
    const origin = window.location.origin;

    const configuredSiteUrl = (
      globalSEO?.siteUrl || origin
    ).replace(/\/+$/, "");

    const normalizedPath = canonicalPath.startsWith("/")
      ? canonicalPath
      : `/${canonicalPath}`;

    const canonicalUrl = `${configuredSiteUrl}${normalizedPath}`;

    // ========================================
    // TITLE
    // ========================================

    const pageTitle =
      title || globalSEO?.siteTitle || "S-DevWorks";

    document.title = pageTitle;

    upsertMeta('meta[property="og:title"]', {
      property: "og:title",
      content: pageTitle,
    });

    upsertMeta('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: pageTitle,
    });

    // ========================================
    // DESCRIPTION
    // ========================================

    const pageDescription =
      description || globalSEO?.metaDescription || "";

    if (pageDescription) {
      upsertMeta('meta[name="description"]', {
        name: "description",
        content: pageDescription,
      });

      upsertMeta('meta[property="og:description"]', {
        property: "og:description",
        content: description || globalSEO?.ogDescription || pageDescription,
      });

      upsertMeta('meta[name="twitter:description"]', {
        name: "twitter:description",
        content: description || globalSEO?.ogDescription || pageDescription,
      });
    }

    // ========================================
    // KEYWORDS
    // ========================================

    const pageKeywords =
      keywords ||
      (globalSEO?.defaultKeywords || []).join(", ");

    if (pageKeywords) {
      upsertMeta('meta[name="keywords"]', {
        name: "keywords",
        content: pageKeywords,
      });
    }

    // ========================================
    // ROBOTS
    // ========================================

    const robotsContent =
      robots ||
      `${globalSEO?.robotsIndex === false ? "noindex" : "index"}, ${
        globalSEO?.robotsFollow === false ? "nofollow" : "follow"
      }`;

    upsertMeta('meta[name="robots"]', {
      name: "robots",
      content: robotsContent,
    });

    // ========================================
    // OPEN GRAPH
    // ========================================

    const ogTitle =
      title || globalSEO?.ogTitle || pageTitle;

    const ogDescription =
      description || globalSEO?.ogDescription || pageDescription;

    const ogImageUrl =
      globalSEO?.ogImage || `${origin}/og-image.jpg`;

    upsertMeta('meta[property="og:title"]', {
      property: "og:title",
      content: ogTitle,
    });

    upsertMeta('meta[property="og:type"]', {
      property: "og:type",
      content: ogType,
    });

    upsertMeta('meta[property="og:url"]', {
      property: "og:url",
      content: canonicalUrl,
    });

    upsertMeta('meta[property="og:image"]', {
      property: "og:image",
      content: ogImageUrl,
    });

    upsertMeta('meta[property="og:site_name"]', {
      property: "og:site_name",
      content: globalSEO?.siteTitle || "S-DevWorks",
    });

    // ========================================
    // TWITTER CARDS
    // ========================================

    upsertMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary_large_image",
    });

    upsertMeta('meta[name="twitter:image"]', {
      name: "twitter:image",
      content: ogImageUrl,
    });

    // ========================================
    // CANONICAL URL
    // ========================================

    upsertLink("canonical", canonicalUrl);

    // ========================================
    // STRUCTURED DATA (JSON-LD)
    // ========================================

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
  }, [
    title,
    description,
    keywords,
    canonicalPath,
    ogType,
    robots,
    schema,
    globalSEO,
  ]);

  return null;
}

export default SeoHead;
