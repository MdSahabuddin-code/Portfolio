const toSvgDataUri = (svg) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    svg.replace(/\s+/g, " ").trim()
  )}`;

const esc = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Generate high-contrast archival spine artwork matching the 188:1089 CodePen proportion
export const createBookSpineSvg = ({
  volume,
  shortTitle,
  categoryTag,
  bg,
  fg,
  accent,
}) =>
  toSvgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 188 1089">
    <rect width="188" height="1089" fill="${bg}"/>
    <rect x="8" y="8" width="172" height="1073" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
    <rect x="0" y="64" width="188" height="12" fill="${accent}"/>
    <rect x="0" y="1008" width="188" height="14" fill="${accent}"/>

    <text x="94" y="44" text-anchor="middle" fill="${fg}" font-family="Inter,sans-serif" font-size="22" font-weight="700" letter-spacing="3">${esc(volume)}</text>

    <g transform="translate(94, 540) rotate(-90)">
      <text x="0" y="12" text-anchor="middle" fill="${fg}" font-family="Georgia,serif" font-size="44" font-weight="700" letter-spacing="1.5">${esc(shortTitle)}</text>
    </g>

    <rect x="28" y="925" width="132" height="44" rx="4" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-opacity="0.5"/>
    <text x="94" y="954" text-anchor="middle" fill="${fg}" font-family="Inter,sans-serif" font-size="18" font-weight="700" letter-spacing="2">${esc(categoryTag)}</text>
    <text x="94" y="1058" text-anchor="middle" fill="${accent}" font-family="Inter,sans-serif" font-size="16" font-weight="700" letter-spacing="3">S-DEVWORKS</text>
  </svg>
`);

// Generate editorial front cover artwork matching the 375:675 CodePen cover proportion
export const createBookCoverSvg = ({
  volume,
  client,
  categoryLabel,
  deliverable,
  snippet,
  reviewer,
  bg,
  fg,
  accent,
  motifColor,
}) => {
  const words = snippet.split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > 26 && current) {
      lines.push(current.trim());
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  }
  if (current) lines.push(current.trim());

  const quoteTspans = lines
    .slice(0, 5)
    .map(
      (line, idx) =>
        `<tspan x="36" dy="${idx === 0 ? 0 : 28}">${esc(line)}</tspan>`
    )
    .join("");

  return toSvgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 375 675">
    <defs>
      <linearGradient id="covGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="${motifColor}"/>
      </linearGradient>
    </defs>
    <rect width="375" height="675" fill="url(#covGrad)"/>
    <rect x="18" y="18" width="339" height="639" rx="4" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>

    <!-- Header Rule -->
    <text x="36" y="54" fill="${accent}" font-family="Inter,sans-serif" font-size="11" font-weight="700" letter-spacing="2.4">${esc(volume)} · CLIENT EDITION</text>
    <line x1="36" y1="70" x2="339" y2="70" stroke="${fg}" stroke-opacity="0.2"/>

    <!-- Service / Custom Product Pill -->
    <rect x="36" y="90" width="210" height="28" rx="2" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-opacity="0.6"/>
    <text x="48" y="108" fill="${accent}" font-family="Inter,sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.6">${esc(categoryLabel)}</text>

    <!-- Client Title -->
    <text x="36" y="168" fill="${fg}" font-family="Georgia,serif" font-size="30" font-weight="700">${esc(client)}</text>
    <text x="36" y="198" fill="${fg}" fill-opacity="0.72" font-family="Inter,sans-serif" font-size="12" font-weight="600" letter-spacing="0.8">${esc(deliverable)}</text>

    <!-- Editorial Emblem -->
    <circle cx="187.5" cy="310" r="68" fill="${accent}" fill-opacity="0.1" stroke="${accent}" stroke-opacity="0.45" stroke-dasharray="4 4"/>
    <circle cx="187.5" cy="310" r="44" fill="none" stroke="${accent}" stroke-width="1.5"/>
    <text x="187.5" y="324" text-anchor="middle" fill="${accent}" font-family="Georgia,serif" font-size="42" font-style="italic" font-weight="700">“</text>

    <!-- Excerpt Quote -->
    <text x="36" y="432" fill="${fg}" font-family="Georgia,serif" font-size="18.5" font-style="italic">${quoteTspans}</text>

    <!-- Reviewer Footer -->
    <line x1="36" y1="588" x2="339" y2="588" stroke="${fg}" stroke-opacity="0.22"/>
    <text x="36" y="616" fill="${fg}" font-family="Inter,sans-serif" font-size="11.5" font-weight="700" letter-spacing="0.6">${esc(reviewer)}</text>
    <text x="36" y="636" fill="${accent}" font-family="Inter,sans-serif" font-size="9.5" font-weight="700" letter-spacing="2">S-DEVWORKS ARCHIVE</text>
  </svg>
`);
};

export const CLIENT_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "web", label: "Web Development" },
  { id: "app", label: "Applications" },
  { id: "software", label: "Custom Software" },
];

export const CLIENT_STORIES = [
  {
    id: "standard-metal",
    volume: "01",
    category: "web",
    categoryLabel: "WEB DEVELOPMENT",
    client: "Standard Metal Co.",
    shortTitle: "STANDARD METAL",
    deliverable: "INDUSTRIAL WEB & CATALOGUE PORTAL",
    snippet:
      "Every product specification is now effortless for buyers to explore online.",
    message:
      "Before working with S-DevWorks, sharing our industrial product lines with new buyers took endless PDF emails and manual follow-ups. They engineered a clean, responsive catalogue website with an organized admin backend that cut enquiry bottlenecks and immediately elevated how clients view our company.",
    reviewer: "Rajesh Verma — Managing Director",
    credit: "Custom Web Development & Catalogue Portal delivered by S-DevWorks",
    palette: {
      bg: "#192338",
      motifColor: "#0F1624",
      fg: "#F3EFE6",
      accent: "#D6BD8B",
      tag: "WEB",
    },
  },
  {
    id: "noire-retail",
    volume: "02",
    category: "web",
    categoryLabel: "WEB DEVELOPMENT",
    client: "Noiré Atelier",
    shortTitle: "NOIRE ATELIER",
    deliverable: "LUXURY E-COMMERCE STOREFRONT",
    snippet:
      "Our collections finally feel editorial, fast, and effortless on mobile screens.",
    message:
      "We wanted an online storefront that felt calm and curated rather than cluttered like a generic template. S-DevWorks nailed the typography, high-speed product galleries, and inquiry flow—customers stay longer and checkout interactions feel noticeably smoother.",
    reviewer: "Ananya Sen — Founder & Creative Lead",
    credit: "E-Commerce Web Experience crafted by S-DevWorks",
    palette: {
      bg: "#2B1E1A",
      motifColor: "#17100E",
      fg: "#F6F1EA",
      accent: "#E2B486",
      tag: "WEB",
    },
  },
  {
    id: "stockpulse-app",
    volume: "03",
    category: "app",
    categoryLabel: "APPLICATION DEV",
    client: "Kiran Traders",
    shortTitle: "KIRAN TRADERS",
    deliverable: "MOBILE & DESKTOP ORDER APP",
    snippet:
      "Our field reps place verified orders in seconds instead of calling the desk.",
    message:
      "Our field sales team needed an application that could log customer orders and show live stock balances cleanly on phones and desktops alike. S-DevWorks built a dependable cross-platform app with zero clutter, cutting daily order entry errors across our entire warehouse.",
    reviewer: "Sandeep Kulkarni — Operations Head",
    credit: "Cross-Platform Application Development by S-DevWorks",
    palette: {
      bg: "#182D27",
      motifColor: "#0E1C18",
      fg: "#F2EFE9",
      accent: "#8FD1B3",
      tag: "APP",
    },
  },
  {
    id: "nexora-billing",
    volume: "04",
    category: "software",
    categoryLabel: "CUSTOM SOFTWARE",
    client: "MetroMart Supply",
    shortTitle: "METROMART POS",
    deliverable: "CUSTOM INVENTORY & BILLING SUITE",
    snippet:
      "Billing, GST invoices, and stock alerts now run from one fast dashboard.",
    message:
      "Off-the-shelf billing tools never matched how our multi-godown dispatch actually works. S-DevWorks studied our exact workflow and delivered a custom inventory and POS product tailored to our staff—reconciliation that used to take two hours now finishes in five minutes.",
    reviewer: "Vikram Malhotra — Business Owner",
    credit: "Custom Software Product (Inventory & Billing Suite) by S-DevWorks",
    palette: {
      bg: "#1E223B",
      motifColor: "#111424",
      fg: "#F5F2EC",
      accent: "#7EA6FF",
      tag: "SUITE",
    },
  },
  {
    id: "campus-companion",
    volume: "05",
    category: "app",
    categoryLabel: "APPLICATION DEV",
    client: "EduBridge Care",
    shortTitle: "EDUBRIDGE APP",
    deliverable: "CLIENT SCHEDULING & MOBILE APP",
    snippet:
      "Students and coordinators stay synced with clean real-time updates.",
    message:
      "S-DevWorks transformed our scattered spreadsheet reminders into a clean mobile and web application. Parents, mentors, and coordinators each see exactly what they need in seconds, and onboarding new staff requires almost no training.",
    reviewer: "Dr. Kavita Nair — Academic Coordinator",
    credit: "Mobile & Web Application Engineering by S-DevWorks",
    palette: {
      bg: "#312617",
      motifColor: "#1A140C",
      fg: "#F6F1E7",
      accent: "#D6BD8B",
      tag: "APP",
    },
  },
  {
    id: "workledger-erp",
    volume: "06",
    category: "software",
    categoryLabel: "CUSTOM SOFTWARE",
    client: "Vanguard FabWorks",
    shortTitle: "VANGUARD LEDGER",
    deliverable: "CUSTOM WORKFLOW & EMPLOYEE PANEL",
    snippet:
      "Shift logs, approvals, and project costing finally live in one source of truth.",
    message:
      "Every workshop has its own rhythm, and S-DevWorks respected that from day one. Their custom business management dashboard unified staff attendance, job costing, and monthly status summaries with crystal-clear permissions and reliable cloud uptime.",
    reviewer: "Arjun Deshmukh — Partner",
    credit: "Custom Business Management Software by S-DevWorks",
    palette: {
      bg: "#262320",
      motifColor: "#151311",
      fg: "#F3EFE6",
      accent: "#C9A56B",
      tag: "SUITE",
    },
  },
  {
    id: "aurelia-studio",
    volume: "07",
    category: "web",
    categoryLabel: "WEB DEVELOPMENT",
    client: "Aurelia Architects",
    shortTitle: "AURELIA STUDIO",
    deliverable: "BESPOKE ARCHITECTURE PORTFOLIO",
    snippet:
      "The website presents our spatial work with restraint and pixel precision.",
    message:
      "Architecture depends on proportion and calm space—and S-DevWorks brought that exact sensibility to code. Every project transition feels deliberate, typography scales effortlessly to ultra-wide monitors, and inbound studio enquiries doubled within weeks of launch.",
    reviewer: "Neha Kapoor — Principal Architect",
    credit: "Editorial Web Design & React Development by S-DevWorks",
    palette: {
      bg: "#2B2C28",
      motifColor: "#171815",
      fg: "#F4F2ED",
      accent: "#D6BD8B",
      tag: "WEB",
    },
  },
  {
    id: "fleetpulse-app",
    volume: "08",
    category: "app",
    categoryLabel: "APPLICATION DEV",
    client: "SwiftLine Logistics",
    shortTitle: "SWIFTLINE APP",
    deliverable: "DISPATCH TRACKING APPLICATION",
    snippet:
      "Drivers confirm deliveries with zero friction while managers see live routes.",
    message:
      "We needed a lightweight Android and web dispatch application that worked reliably even in low-connectivity corridors. S-DevWorks designed an intuitive interface our drivers adopted on day one and paired it with automated customer status notifications.",
    reviewer: "Farhan Qureshi — Fleet Manager",
    credit: "Dispatch Mobile & Web Application by S-DevWorks",
    palette: {
      bg: "#1D2A38",
      motifColor: "#101822",
      fg: "#F3EFE6",
      accent: "#8FB8F0",
      tag: "APP",
    },
  },
  {
    id: "medisync-product",
    volume: "09",
    category: "software",
    categoryLabel: "CUSTOM SOFTWARE",
    client: "CarePoint Clinics",
    shortTitle: "CAREPOINT DESK",
    deliverable: "CUSTOM PHARMACY & STOCK PRODUCT",
    snippet:
      "Expiry tracking, batch alerts, and daily billing work without a single hiccup.",
    message:
      "Having S-DevWorks build our custom pharmacy stock and billing product eliminated spreadsheet errors completely. Low-stock warnings and automated supplier summaries run silently in the background so our team can focus fully on patient care.",
    reviewer: "Dr. Ritu Sharma — Clinic Director",
    credit: "Custom Software Product & Support by S-DevWorks",
    palette: {
      bg: "#252936",
      motifColor: "#14161F",
      fg: "#F5F2EA",
      accent: "#E6C78A",
      tag: "SUITE",
    },
  },
].map((story) => ({
  ...story,
  spineSrc: createBookSpineSvg({
    volume: story.volume,
    shortTitle: story.shortTitle,
    categoryTag: story.palette.tag,
    bg: story.palette.bg,
    fg: story.palette.fg,
    accent: story.palette.accent,
  }),
  coverSrc: createBookCoverSvg({
    volume: story.volume,
    client: story.client,
    categoryLabel: story.categoryLabel,
    deliverable: story.deliverable,
    snippet: story.snippet,
    reviewer: story.reviewer,
    bg: story.palette.bg,
    fg: story.palette.fg,
    accent: story.palette.accent,
    motifColor: story.palette.motifColor,
  }),
}));
