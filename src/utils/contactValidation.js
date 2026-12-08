// Shared client-side validation for Contact Form name and email
// Supports all global consumer email providers & international business/ccTLD domains,
// while catching mistyped provider names (including @mail.com -> @gmail.com and *.co provider typos).

const ALLOWED_PERSONAL_DOMAINS = new Set([
  // Google
  "gmail.com",
  "googlemail.com",

  // Microsoft
  "outlook.com",
  "outlook.in",
  "outlook.co.uk",
  "outlook.de",
  "outlook.fr",
  "outlook.es",
  "outlook.it",
  "outlook.jp",
  "outlook.com.au",
  "outlook.com.br",
  "outlook.sa",
  "outlook.ae",
  "hotmail.com",
  "hotmail.co.uk",
  "hotmail.in",
  "hotmail.fr",
  "hotmail.de",
  "hotmail.es",
  "hotmail.it",
  "hotmail.ca",
  "live.com",
  "live.in",
  "live.co.uk",
  "live.fr",
  "live.de",
  "live.ca",
  "live.com.au",
  "msn.com",

  // Yahoo
  "yahoo.com",
  "yahoo.co.in",
  "yahoo.in",
  "yahoo.co.uk",
  "yahoo.ca",
  "yahoo.com.au",
  "yahoo.fr",
  "yahoo.de",
  "yahoo.es",
  "yahoo.it",
  "yahoo.co.jp",
  "yahoo.com.br",
  "yahoo.com.sg",
  "yahoo.com.hk",
  "yahoo.com.tw",
  "ymail.com",
  "rocketmail.com",

  // Apple
  "icloud.com",
  "me.com",
  "mac.com",

  // Privacy / Cloud Email Providers
  "proton.me",
  "protonmail.com",
  "protonmail.ch",
  "pm.me",
  "zoho.com",
  "zoho.in",
  "zoho.eu",
  "zohomail.com",
  "zohomail.in",
  "zohomail.eu",
  "fastmail.com",
  "fastmail.fm",
  "tutanota.com",
  "tutanota.de",
  "tuta.io",
  "tuta.com",
  "hey.com",
  "duck.com",
  "hushmail.com",
  "runbox.com",
  "posteo.de",
  "mailbox.org",
  "startmail.com",
  "gmx.com",
  "gmx.net",
  "gmx.de",
  "gmx.at",
  "gmx.ch",
  "gmx.co.uk",
  "aol.com",

  // India & South Asia ISPs / Portals
  "rediffmail.com",
  "rediff.com",
  "sify.com",
  "indiatimes.com",

  // Europe ISPs / Portals
  "web.de",
  "t-online.de",
  "freenet.de",
  "arcor.de",
  "orange.fr",
  "wanadoo.fr",
  "free.fr",
  "laposte.net",
  "sfr.fr",
  "libero.it",
  "virgilio.it",
  "alice.it",
  "tin.it",
  "tiscali.it",
  "wp.pl",
  "o2.pl",
  "onet.pl",
  "interia.pl",
  "poczta.fm",
  "seznam.cz",
  "email.cz",
  "centrum.cz",
  "azet.sk",
  "freemail.hu",
  "citromail.hu",
  "ukr.net",
  "i.ua",
  "abv.bg",
  "mail.bg",
  "ziggo.nl",
  "kpnmail.nl",
  "hetnet.nl",
  "xs4all.nl",
  "telenet.be",
  "skynet.be",
  "bluewin.ch",
  "hispeed.ch",
  "sunrise.ch",
  "telefonica.net",
  "sapo.pt",
  "telia.com",
  "spray.se",
  "home.se",
  "online.no",
  "broadpark.no",
  "tdcadsl.dk",
  "kolumbus.fi",
  "luukku.com",

  // UK, North America & Oceania ISPs
  "btinternet.com",
  "btopenworld.com",
  "sky.com",
  "virginmedia.com",
  "talktalk.net",
  "blueyonder.co.uk",
  "ntlworld.com",
  "verizon.net",
  "comcast.net",
  "att.net",
  "sbcglobal.net",
  "bellsouth.net",
  "cox.net",
  "charter.net",
  "earthlink.net",
  "optonline.net",
  "shaw.ca",
  "rogers.com",
  "telus.net",
  "sympatico.ca",
  "bell.net",
  "videotron.ca",
  "optusnet.com.au",
  "bigpond.com",
  "bigpond.net.au",
  "iinet.net.au",
  "tpg.com.au",
  "xtra.co.nz",
  "spark.co.nz",

  // APAC, Russia, LATAM & Africa ISPs
  "yandex.com",
  "yandex.ru",
  "yandex.in",
  "mail.ru",
  "inbox.ru",
  "list.ru",
  "bk.ru",
  "rambler.ru",
  "qq.com",
  "foxmail.com",
  "163.com",
  "126.com",
  "yeah.net",
  "sina.com",
  "sohu.com",
  "naver.com",
  "daum.net",
  "hanmail.net",
  "kakao.com",
  "docomo.ne.jp",
  "softbank.ne.jp",
  "ezweb.ne.jp",
  "nifty.com",
  "biglobe.ne.jp",
  "singnet.com.sg",
  "starhub.net.sg",
  "tm.net.my",
  "uol.com.br",
  "bol.com.br",
  "terra.com.br",
  "ig.com.br",
  "globomail.com",
  "fibertel.com.ar",
  "speedy.com.ar",
  "prodigy.net.mx",
  "mweb.co.za",
  "telkomsa.net",
  "vodamail.co.za",
]);

const PROVIDER_ROOT_CANONICAL = {
  gmail: "gmail.com",
  googlemail: "gmail.com",
  mail: "gmail.com",
  yahoo: "yahoo.com",
  ymail: "ymail.com",
  rocketmail: "rocketmail.com",
  outlook: "outlook.com",
  hotmail: "hotmail.com",
  icloud: "icloud.com",
  protonmail: "protonmail.com",
  zohomail: "zohomail.com",
  zoho: "zoho.com",
  rediffmail: "rediffmail.com",
  rediff: "rediff.com",
  live: "live.com",
  msn: "msn.com",
  aol: "aol.com",
  gmx: "gmx.com",
  fastmail: "fastmail.com",
  tutanota: "tutanota.com",
  yandex: "yandex.com",
};

const PROVIDER_TYPO_MAP = {
  mail: "gmail.com",
  maill: "gmail.com",
  mial: "gmail.com",
  gmai: "gmail.com",
  gmial: "gmail.com",
  gmal: "gmail.com",
  gamil: "gmail.com",
  gnail: "gmail.com",
  gmaill: "gmail.com",
  gmaik: "gmail.com",
  gimail: "gmail.com",
  gamail: "gmail.com",
  gmaol: "gmail.com",
  gmil: "gmail.com",
  gmeil: "gmail.com",
  gmaiil: "gmail.com",
  gmaile: "gmail.com",
  gemail: "gmail.com",
  mgail: "gmail.com",
  gmailc: "gmail.com",
  yaho: "yahoo.com",
  yahooo: "yahoo.com",
  yhaoo: "yahoo.com",
  yaoo: "yahoo.com",
  yahho: "yahoo.com",
  yhoo: "yahoo.com",
  yahool: "yahoo.com",
  outlok: "outlook.com",
  outllok: "outlook.com",
  outook: "outlook.com",
  oulook: "outlook.com",
  outloook: "outlook.com",
  outlool: "outlook.com",
  outluk: "outlook.com",
  hotmai: "hotmail.com",
  hotmal: "hotmail.com",
  hotmial: "hotmail.com",
  homail: "hotmail.com",
  hotamil: "hotmail.com",
  htomail: "hotmail.com",
  hotmaill: "hotmail.com",
  hotmsil: "hotmail.com",
  hotmaik: "hotmail.com",
  iclod: "icloud.com",
  iclud: "icloud.com",
  icloude: "icloud.com",
  icoud: "icloud.com",
  icluod: "icloud.com",
  iclouds: "icloud.com",
  protonmal: "protonmail.com",
  protonmial: "protonmail.com",
  protonmaill: "protonmail.com",
  zohomal: "zohomail.com",
  zohoml: "zohomail.com",
  redifmail: "rediffmail.com",
  rediffmal: "rediffmail.com",
  rediffmial: "rediffmail.com",
  redifffmail: "rediffmail.com",
};

const DISPOSABLE_OR_FAKE_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "guerrillamail.com",
  "10minutemail.com",
  "yopmail.com",
  "throwawaymail.com",
  "getnada.com",
  "trashmail.com",
  "sharklasers.com",
  "dispostable.com",
  "fakeinbox.com",
  "maildrop.cc",
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "invalid.com",
]);

const BAD_TLD_TYPOS = new Set([
  "con",
  "cmo",
  "vom",
  "xom",
  "coom",
  "comm",
  "ocm",
  "cim",
  "cop",
  "gmai",
  "gamil",
  "yaho",
  "outlok",
  "hotmal",
  "orgg",
  "nett",
  "inm",
  "test",
  "local",
  "localhost",
  "invalid",
  "example",
  "internal",
]);

// Generic, sponsored, business, and all ISO-3166 country-code TLDs worldwide
const VALID_TLDS = new Set([
  // Generic & Business ICANN TLDs
  "com", "org", "net", "edu", "gov", "mil", "int", "info", "biz", "name", "pro",
  "aero", "coop", "museum", "jobs", "mobi", "travel", "tel", "asia", "cat", "post",
  "xxx", "app", "dev", "page", "day", "new", "how", "soy", "foo", "bar", "xyz",
  "club", "online", "site", "store", "shop", "tech", "cloud", "software", "digital",
  "studio", "agency", "design", "systems", "solutions", "services", "consulting",
  "works", "group", "global", "team", "company", "ventures", "capital", "partners",
  "media", "network", "blog", "life", "live", "world", "earth", "space", "today",
  "zone", "finance", "financial", "health", "care", "medical", "clinic", "dental",
  "legal", "law", "bank", "insurance", "academy", "school", "university", "college",
  "training", "education", "foundation", "institute", "exchange", "money", "events",
  "marketing", "security", "support", "center", "build", "code", "data", "labs",
  "hub", "email", "energy", "bio", "eco", "green", "market", "supply", "logistics",
  "news", "press", "video", "audio", "games", "host", "link", "click", "fit",
  // All Worldwide Country-Code TLDs (ISO-3166 + EU + UK)
  "ac", "ad", "ae", "af", "ag", "ai", "al", "am", "ao", "aq", "ar", "as", "at",
  "au", "aw", "ax", "az", "ba", "bb", "bd", "be", "bf", "bg", "bh", "bi", "bj",
  "bm", "bn", "bo", "br", "bs", "bt", "bw", "by", "bz", "ca", "cc", "cd", "cf",
  "cg", "ch", "ci", "ck", "cl", "cm", "cn", "co", "cr", "cu", "cv", "cw", "cx",
  "cy", "cz", "de", "dj", "dk", "dm", "do", "dz", "ec", "ee", "eg", "er", "es",
  "et", "eu", "fi", "fj", "fk", "fm", "fo", "fr", "ga", "gb", "gd", "ge", "gf",
  "gg", "gh", "gi", "gl", "gm", "gn", "gp", "gq", "gr", "gs", "gt", "gu", "gw",
  "gy", "hk", "hm", "hn", "hr", "ht", "hu", "id", "ie", "il", "im", "in", "io",
  "iq", "ir", "is", "it", "je", "jm", "jo", "jp", "ke", "kg", "kh", "ki", "km",
  "kn", "kp", "kr", "kw", "ky", "kz", "la", "lb", "lc", "li", "lk", "lr", "ls",
  "lt", "lu", "lv", "ly", "ma", "mc", "md", "me", "mg", "mh", "mk", "ml", "mm",
  "mn", "mo", "mp", "mq", "mr", "ms", "mt", "mu", "mv", "mw", "mx", "my", "mz",
  "na", "nc", "ne", "nf", "ng", "ni", "nl", "no", "np", "nr", "nu", "nz", "om",
  "pa", "pe", "pf", "pg", "ph", "pk", "pl", "pm", "pn", "pr", "ps", "pt", "pw",
  "py", "qa", "re", "ro", "rs", "ru", "rw", "sa", "sb", "sc", "sd", "se", "sg",
  "sh", "si", "sk", "sl", "sm", "sn", "so", "sr", "ss", "st", "su", "sv", "sx",
  "sy", "sz", "tc", "td", "tf", "tg", "th", "tj", "tk", "tl", "tm", "tn", "to",
  "tr", "tt", "tv", "tw", "tz", "ua", "ug", "uk", "us", "uy", "uz", "va", "vc",
  "ve", "vg", "vi", "vn", "vu", "wf", "ws", "ye", "yt", "za", "zm", "zw",
]);

const SECOND_LEVEL_PREFIXES = new Set([
  "co", "com", "org", "net", "edu", "ac", "gov", "nic", "res", "ne", "or", "go",
]);

function editDistance(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export function validateFullName(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return "Please enter your full name.";
  if (trimmed.length > 100) return "Name cannot exceed 100 characters.";
  if (!/^[a-zA-Z\u00C0-\u024F\s.'’-]+$/.test(trimmed)) {
    return "Full name can only contain letters, spaces, dots, hyphens, or apostrophes.";
  }

  const letters = trimmed.match(/[a-zA-Z\u00C0-\u024F]/g) || [];
  if (trimmed.length < 3 || letters.length < 3) {
    return "Full name must be at least 3 letters.";
  }

  const lettersOnly = letters.join("").toLowerCase();
  if (/^(.)\1+$/.test(lettersOnly)) {
    return "Please enter a valid full name.";
  }

  return "";
}

export function validateEmailAddress(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return "Please enter your email address.";
  if (trimmed.length > 254) return "Email cannot exceed 254 characters.";
  if (/\s/.test(trimmed)) return "Email address cannot contain spaces.";

  const atParts = trimmed.split("@");
  if (atParts.length !== 2) {
    return "Please enter a valid email address.";
  }

  const [localPart, rawDomain] = atParts;
  if (!localPart || !rawDomain) {
    return "Please enter a valid email address.";
  }
  if (localPart.length > 64 || rawDomain.length > 253) {
    return "Please enter a valid email address.";
  }
  if (
    !/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(localPart) ||
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..") ||
    !/[a-zA-Z0-9]/.test(localPart)
  ) {
    return "Please enter a valid email username before @.";
  }

  const domain = rawDomain.toLowerCase();
  const labels = domain.split(".");
  if (labels.length < 2) {
    return "Please enter a valid email domain (e.g. gmail.com or company.com).";
  }

  const validLabelRegex = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
  if (labels.some((label) => !validLabelRegex.test(label))) {
    return "Please enter a valid email domain.";
  }

  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,24}$/.test(tld) || BAD_TLD_TYPOS.has(tld) || !VALID_TLDS.has(tld)) {
    return `Please check your email domain extension (.${tld}).`;
  }

  const hasSecondLevel =
    labels.length >= 3 && SECOND_LEVEL_PREFIXES.has(labels[labels.length - 2]);
  const registeredDomain = hasSecondLevel
    ? labels.slice(-3).join(".")
    : labels.slice(-2).join(".");
  const orgLabel = hasSecondLevel ? labels[labels.length - 3] : labels[labels.length - 2];

  if (ALLOWED_PERSONAL_DOMAINS.has(registeredDomain)) {
    return "";
  }

  if (DISPOSABLE_OR_FAKE_DOMAINS.has(registeredDomain)) {
    return "Please provide an active personal or business email address.";
  }

  if (PROVIDER_TYPO_MAP[orgLabel]) {
    return `Please check the email domain. Did you mean ${localPart}@${PROVIDER_TYPO_MAP[orgLabel]}?`;
  }

  if (PROVIDER_ROOT_CANONICAL[orgLabel]) {
    return `Please check the email domain. Did you mean ${localPart}@${PROVIDER_ROOT_CANONICAL[orgLabel]}?`;
  }

  for (const canonicalDomain of [
    "gmail.com",
    "yahoo.com",
    "outlook.com",
    "hotmail.com",
    "icloud.com",
    "protonmail.com",
    "zohomail.com",
    "rediffmail.com",
    "live.com",
  ]) {
    if (editDistance(registeredDomain, canonicalDomain) === 1) {
      return `Please check the email domain. Did you mean ${localPart}@${canonicalDomain}?`;
    }
  }

  if (orgLabel.length < 2 && !["x.com", "t.co"].includes(registeredDomain)) {
    return "Please enter a valid business or personal email domain.";
  }

  return "";
}
