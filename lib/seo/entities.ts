/**
 * Single source of truth for every entity redmoon.red asserts about itself.
 *
 * Every page's <head>, JSON-LD @graph, llms.txt, sitemap and footer read from
 * here. Nothing indexable restates these values by hand.
 *
 * Rules (ported from yomimaru-web/scripts/seo/entities.ts, each backed by a
 * real incident there):
 *
 * 1. `sameAs` lists only REAL, owned profiles. An invented or unverified profile
 *    URL is a data-quality flag on the whole entity. Add a profile only after
 *    it exists and links back here; a one-way claim is a weak signal.
 * 2. Founder profiles (LinkedIn, GitHub, personal X) belong on the Person, not
 *    on the Organization. Putting them on the company is misattribution.
 * 3. Each entity node is declared in full exactly once, on a page that really
 *    exists, and referenced elsewhere by `@id`. A node whose URL 404s is an
 *    E-E-A-T claim nobody can corroborate.
 * 4. No invented dates. `foundingDate` is the registration date in the
 *    Estonian Business Register, the only date a third party can verify.
 * 5. No SearchAction: redmoon.red has no search endpoint.
 *
 * Registered company details verified against ariregister.rik.ee on
 * 14 September 2026 (see content/company-copy.md).
 */

import type { ProductGalleryImage, ProductHeroVideo } from "../../types";

export const SITE_ORIGIN = "https://redmoon.red";

export const ORG_ID = `${SITE_ORIGIN}/#organization`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
export const PERSON_ID = `${SITE_ORIGIN}/about#maxime-pitaval`;

/** Yomimaru's own stable ids, as published in yomimaru.app's JSON-LD. */
export const YOMIMARU_ORG_ID = "https://yomimaru.app/#organization";
export const YOMIMARU_WEBAPP_ID = "https://yomimaru.app/#webapp";
export const YOMIMARU_AUTHOR_PAGE = "https://yomimaru.app/about";
/** tangence.app/about declares the founder in full under yomimaru.app/about#maxime and lists redmoon.red/about in its sameAs. */
export const TANGENCE_AUTHOR_PAGE = "https://tangence.app/about";
export const YOMIMARU_WIKIDATA = "https://www.wikidata.org/wiki/Q140355695";
/** Tangence's own stable ids, as published in tangence.app's JSON-LD (which names this ORG_ID as its parentOrganization). */
export const TANGENCE_ORG_ID = "https://tangence.app/#organization";
export const TANGENCE_SOFTWARE_ID = "https://tangence.app/#software";
/**
 * Yomitabi's own stable ids, as published in yomitabi.com's JSON-LD
 * (yomimaru-web/yomitabi/site/siteGraph.ts), which names Redmoon as its parentOrganization.
 * Each language edition has its own Blog node at `<its hub>#blog`: see YOMITABI.editions.
 */
export const YOMITABI_ORG_ID = "https://yomitabi.com/#organization";
/** yomitabi.com/about declares the author Person and lists redmoon.red/about in its sameAs. */
export const YOMITABI_AUTHOR_PAGE = "https://yomitabi.com/about";
/** Redmoon Systems OÜ's own Wikidata item (every claim sourced to the Estonian Business Register). */
export const WIKIDATA_ITEM = "https://www.wikidata.org/wiki/Q141451530";

export const ORG = {
  name: "Redmoon",
  legalName: "Redmoon Systems OÜ",
  alternateName: ["Redmoon Systems"],
  tagline: "Designing software for people and agents",
  /** 159 characters: inside Google's ~160-character snippet. */
  description:
    "Redmoon is an independent software studio designing products where the AI works inside the interface, not beside it. Makers of Yomimaru, Yomitabi and Tangence.",
  /**
   * Long form, used as the About card and the first paragraph on /. It names no beta count:
   * the pages list the betas from PRODUCTS, so a launch never leaves this sentence stale.
   */
  descriptionLong:
    "Redmoon is an independent software studio with a design habit and a bet. The bet: software is about to be driven as much by agents as by people, so we design products where the AI works inside the interface instead of answering questions beside it. Yomimaru, our Japanese reading app, puts the tutor inside the sentence you are reading rather than in a panel next to it. Tangence, our task manager for solo founders, lets AI sort every bug and idea you capture before your coding agent picks it up. Yomitabi, our travel journal of Japan, takes Yomimaru's Japanese layer on the road.",
  /** Date the legal entity was entered into the Estonian Business Register. */
  foundingDate: "2026-05-13",
  /** The brand and the first products predate the company. Prose only. */
  buildingSince: 2025,
  registryCode: "17506382",
  euid: "EEARIREG.17506382",
  legalForm: "Private limited company (osaühing)",
  registerUrl: "https://ariregister.rik.ee/eng/company/17506382",
  address: {
    streetAddress: "Ruunaoja tn 3, Lasnamäe linnaosa",
    addressLocality: "Tallinn",
    addressRegion: "Harju maakond",
    postalCode: "11415",
    addressCountry: "EE",
    countryName: "Estonia",
  },
  email: "contact@redmoon.red",
  supportEmail: "support@redmoon.red",
  telephone: "+817085382026",
  /** Measured from public/redmoon-logo.png; update if the file changes. */
  logo: { path: "/redmoon-logo.png", width: 1024, height: 256 },
  twitterHandle: "@redmoonsystems",
  /**
   * Only profiles that exist today. The LinkedIn company page was verified
   * live on 19 September 2026 and links back to redmoon.red. Wikidata stays
   * LAST: it is the authority anchor, not a social profile (same rule as
   * yomimaru.app's ORG_SAME_AS).
   */
  sameAs: [
    "https://www.crunchbase.com/organization/redmoon",
    "https://x.com/redmoonsystems",
    "https://www.linkedin.com/company/redmoon-systems/",
    WIKIDATA_ITEM,
  ],
  /** Public source repository for this very site. Not a profile. */
  sourceRepo: "https://github.com/0xKlyyze/redmoon-portfolio",
} as const;

export const FOUNDER = {
  name: "Maxime Pitaval",
  givenName: "Maxime",
  familyName: "Pitaval",
  jobTitle: "Founder",
  url: `${SITE_ORIGIN}/about`,
  twitterHandle: "@maximeptvl",
  description:
    "Founder of Redmoon Systems OÜ, maker of Yomimaru and Tangence, and author of Yomitabi. French, he learned Japanese self-taught and at the ISI Language School in Tokyo, then built Yomimaru as the daily reading tool he wanted for himself.",
  alumniOf: "ISI Language School",
  sameAs: [
    "https://www.linkedin.com/in/maxime-pitaval-1a298a390",
    "https://github.com/0xKlyyze",
    "https://x.com/maximeptvl",
    // The founder's own pages on the product sites. Each declares a Person whose sameAs lists
    // redmoon.red/about, so the @ids corroborate each other (yomimaru-web scripts/seo/entities.ts AUTHOR).
    YOMIMARU_AUTHOR_PAGE,
    TANGENCE_AUTHOR_PAGE,
    YOMITABI_AUTHOR_PAGE,
  ],
} as const;

/**
 * Yomimaru as an entity. Values mirror yomimaru.app's own Organization node
 * byte for byte (name, url, logo, sameAs) so both sites describe one entity.
 */
export const YOMIMARU = {
  name: "Yomimaru",
  url: "https://yomimaru.app",
  tagline: "Stop studying. Start reading.",
  description:
    "Yomimaru is a Japanese reading app for learners from JLPT N5 to N1. It lets you read native Japanese novels, news and any web article with adaptive furigana, instant vocabulary lookup and an AI grammar tutor that explains the sentence you are reading, then turns what you read into spaced-repetition flashcards.",
  logo: { url: "https://yomimaru.app/brand/logo.webp", width: 2177, height: 543 },
  wikidata: YOMIMARU_WIKIDATA,
  sameAs: [
    "https://x.com/yomimaruApp",
    "https://www.youtube.com/@YomimaruApp",
    "https://www.linkedin.com/company/yomimaru/",
    "https://www.producthunt.com/products/yomimaru",
    "https://www.crunchbase.com/organization/yomimaru",
    // Wikidata stays LAST: it is the authority anchor, not a social profile.
    YOMIMARU_WIKIDATA,
  ],
  /** Section names inside Yomimaru. Not separate products or companies. */
  sections: [
    { name: "Yomibunko", url: "https://yomimaru.app/library", what: "free public library of graded Japanese texts" },
    { name: "Yominews", url: "https://yomimaru.app/news", what: "free easy-Japanese news reader" },
    { name: "Yomikana", url: "https://yomimaru.app/yomikana", what: "free hiragana and katakana trainer" },
  ],
  keyPages: [
    { name: "Pricing", url: "https://yomimaru.app/pricing" },
    { name: "Learn hub (free guides)", url: "https://yomimaru.app/learn" },
    { name: "About the founder", url: YOMIMARU_AUTHOR_PAGE },
  ],
} as const;

/**
 * Tangence (formerly Forge) as an entity. `tagline` and `description` are
 * tangence.app's ONE_LINER and DEFINITION (forge-ai/frontend/scripts/seo/config.ts)
 * verbatim, and `sameAs` is its ORG_SAME_AS: change them there first, then here.
 */
export const TANGENCE = {
  name: "Tangence",
  url: "https://tangence.app",
  formerName: "Forge",
  formerUrl: "https://forge.redmoon.red",
  /** Started as Forge in December 2025; renamed Tangence in November 2026, before launch. Prose only. */
  startedAs: "December 2025",
  renamed: "November 2026",
  /** Public launch with the open 14-day trial. Flip `status` to "Live" in PRODUCTS on that day. */
  launchDate: "December 7, 2026",
  tagline: "Linear for solo founders and their agents",
  description:
    "Tangence is a task manager for solo founders who build with AI coding agents: capture bugs and ideas from your phone, let AI sort them into an Eisenhower matrix, and hand the small stuff to Claude Code, Cursor or Codex in batches.",
  sameAs: [
    "https://x.com/TangenceApp",
    "https://www.linkedin.com/company/tangenceapp/",
    "https://github.com/tangence-app",
  ],
  /** The focus loop, the product's core, from forge-ai/.agents/product-marketing.md. Released features only. */
  loop: [
    { name: "Capture", what: "add a bug, tweak or idea in seconds from your phone, with no fields to fill" },
    { name: "Sort", what: "Tangence AI sets category, priority, importance and effort, and the Eisenhower matrix builds itself" },
    { name: "Hand off", what: "small fixes go to one coding-agent session as a batch; bigger tasks are flagged as needing a plan" },
    { name: "Decide", what: "your attention goes to the choices that will have an impact" },
  ],
  keyPages: [
    { name: "Pricing", url: "https://tangence.app/pricing" },
    { name: "Public roadmap", url: "https://tangence.app/roadmap" },
    { name: "Changelog", url: "https://tangence.app/changelog" },
    { name: "About Tangence", url: "https://tangence.app/about" },
    { name: "Security", url: "https://tangence.app/security" },
    { name: "Contact", url: "https://tangence.app/contact" },
  ],
  /** Tangence has no support inbox: questions and bugs go through this form. */
  contactUrl: "https://tangence.app/contact",
} as const;

/** A language edition of Yomitabi, as yomitabi.com's locale table has it (yomitabi/site/i18n/locales.ts). */
export interface YomitabiEdition {
  /** Its html `lang` and hreflang. */
  code: string;
  /** Its name, in English. */
  name: string;
  /** Its hub: the root for the source language, `/<code>` for an edition. */
  hub: string;
  /**
   * Whether yomitabi.com serves it (`status: 'live'` there). Flip it on the day the edition goes
   * live: the product page, llms.txt and the JSON-LD then name and link it. Until then nothing
   * here links its hub, which answers 404.
   */
  live: boolean;
  /** Its hub's title, in its own language, for llms.txt. */
  hubTitle: string;
}

/**
 * Yomitabi (読み旅) as an entity: Redmoon's travel journal of Japan, a separate site from
 * Yomimaru. `definition` and `principles` follow yomitabi.com's own About page
 * (yomimaru-web/yomitabi/pages/about.md), so both sites describe one publication: change them
 * there first, then here.
 */
export const YOMITABI = {
  name: "Yomitabi",
  url: "https://yomitabi.com",
  japaneseName: "読み旅",
  /** The name's two halves, for the page's facts. */
  nameParts: [
    { ja: "読み", romaji: "yomi", meaning: "reading" },
    { ja: "旅", romaji: "tabi", meaning: "journey" },
  ],
  /** yomitabi.com's footer line, trimmed: "Slow trips through Japan, with the words you need for each place along the way." */
  tagline: "Slow trips through Japan, with the words you need",
  /** yomitabi.com's own one-line definition (about.md), verbatim. */
  definition:
    "Yomitabi is a travel journal of Japan off the beaten path, written by someone who lives here: our own visits, our own photos, and the Japanese you'll read along the way.",
  description:
    "Yomitabi is a free travel journal of Japan off the beaten path, written by Redmoon's founder from Tokyo. Every trip is a real visit: the author's own photos, fares and opening hours dated and linked to their source, and the Japanese you'll read on station signs, onsen doors and menus, with furigana.",
  /** English is the source; each other language is an edition at its own prefix, with its own Blog node. */
  editions: [
    { code: "en", name: "English", hub: "https://yomitabi.com/", live: true, hubTitle: "Japan Destinations by Region: Map and Real Trips" },
    { code: "fr", name: "French", hub: "https://yomitabi.com/fr", live: true, hubTitle: "Blog voyage Japon : hors des sentiers battus" },
  ],
  email: "hello@yomitabi.com",
  launched: "27 November 2026",
  firstTrip: { name: "Nozawa Onsen", url: "https://yomitabi.com/nozawa-onsen" },
  /** The four "How we write these" principles from about.md. */
  principles: [
    { name: "We went", what: "every trip is one real visit, dated to the month, and places we haven't been to don't get written up" },
    { name: "Our own photos", what: "the photos are ours unless a caption credits someone else, and faces are blurred" },
    { name: "Facts with a date and a source", what: "fares, hours and travel times say when they were checked and link the page they came from" },
    { name: "The Japanese you'll read there", what: "station names, onsen signs and menus as they are written, with furigana" },
  ],
  /** What a trip page answers, in the order travellers search for it (yomimaru-web plans/yomitabi-travel-blog.md §12). */
  answers: [
    "How to get there, where to stay and when to go, answered at the top of the page, with the door-to-door time from Tokyo",
    "Month-by-month weather from the Japan Meteorological Agency's 1991–2020 climate normals",
    "Is it worth visiting? A score on clear criteria, ending with who should go and who should skip it",
    "A recommended itinerary, with the time and fare of every leg",
    "A map drawn in Yomitabi's own style from OpenStreetMap data, with plain links to Google Maps for directions",
  ],
  keyPages: [
    { name: "Japan destinations by region (the home page)", url: "https://yomitabi.com/" },
    { name: "Nozawa Onsen, the first trip", url: "https://yomitabi.com/nozawa-onsen" },
    { name: "About Yomitabi and its author", url: YOMITABI_AUTHOR_PAGE },
    { name: "Contact", url: "https://yomitabi.com/contact" },
  ],
} as const;

/** The editions yomitabi.com serves today. */
export const YOMITABI_LIVE_EDITIONS: readonly YomitabiEdition[] = YOMITABI.editions.filter((e) => e.live);

/** An edition's Blog node, as yomitabi.com names it (siteGraph.ts `yomitabiBlogId`). */
export function yomitabiBlogId(edition: Pick<YomitabiEdition, "hub">): string {
  return `${edition.hub}#blog`;
}

export type ProductStatus = "Live" | "Beta" | "Sunset";

export interface ProductEntry {
  slug: string;
  name: string;
  tagline: string;
  status: ProductStatus;
  url: string;
  /** Whether redmoon.red has a dedicated page at /products/<slug>. */
  hasPage: boolean;
  description: string;
  supportEmail?: string;
  /** A support page, for products that use a contact form instead of an inbox. */
  supportUrl?: string;
  /** The link to the product's own site. Defaults to "Open <name>"; a site you read takes "Read <name>". */
  cta?: string;
  /** Hex color used by the 3D scene fallback data. */
  color: string;
  /** Optional hero demo video for static fallback data. */
  heroVideo?: ProductHeroVideo;
  /** Optional product gallery images for static fallback data. */
  gallery?: ProductGalleryImage[];
}

export const PRODUCTS: readonly ProductEntry[] = [
  {
    slug: "yomimaru",
    name: YOMIMARU.name,
    tagline: YOMIMARU.tagline,
    status: "Live",
    url: YOMIMARU.url,
    hasPage: true,
    description: YOMIMARU.description,
    supportEmail: "support@yomimaru.app",
    // Warm dark-mode "yomi" chestnut-amber ink matching Yomimaru's mascot and wordmark.
    color: "#D99A66",
  },
  {
    slug: "yomitabi",
    name: YOMITABI.name,
    tagline: YOMITABI.tagline,
    status: "Live",
    url: YOMITABI.url,
    hasPage: true,
    description: YOMITABI.description,
    supportEmail: YOMITABI.email,
    cta: `Read ${YOMITABI.name}`,
    // The brand's "tabi" terracotta-vermilion red paired with its brown strata stone.
    color: "#DF5D44",
  },
  {
    slug: "tangence",
    name: TANGENCE.name,
    tagline: TANGENCE.tagline,
    status: "Beta",
    url: TANGENCE.url,
    hasPage: true,
    description: TANGENCE.description,
    supportUrl: TANGENCE.contactUrl,
    color: "#8B5CF6",
  },
  {
    slug: "orbit",
    name: "Orbit",
    tagline: "DeFi portfolio analysis",
    status: "Beta",
    url: "https://orbit.redmoon.red/",
    hasPage: false,
    description:
      "Orbit is a privacy-first DeFi portfolio dashboard. Positions are tracked manually, never through wallet connections, and an embedded AI agent monitors leverage, liquidation risk and yield across protocols.",
    supportEmail: "support@redmoon.red",
    // Orbit's ringed-planet gold.
    color: "#F5C81B",
  },
  {
    slug: "nutriko",
    name: "Nutriko",
    tagline: "AI-tailored nutrition guide",
    status: "Beta",
    url: "https://nutriko.redmoon.red/",
    hasPage: false,
    description:
      "Nutriko builds nutrition plans around real constraints: your grocery budget, your kitchen equipment and the minutes you actually have to cook, with shopping lists and recipes that fit.",
    supportEmail: "support@redmoon.red",
    color: "#00FF94",
  },
] as const;

export const BETA_PRODUCTS = PRODUCTS.filter((p) => p.status === "Beta");

/** "a, b and c". */
export function joinAnd(names: readonly string[]): string {
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names.join("");
}

/** The label of the link to a product's own site. */
export function ctaLabel(p: ProductEntry): string {
  return p.cta ?? `Open ${p.name}`;
}

/** Mailto for an inbox, else the product's support page. */
export function supportHref(p: ProductEntry): string | undefined {
  return p.supportEmail ? `mailto:${p.supportEmail}` : p.supportUrl;
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}

export function formatAddress(): string {
  const a = ORG.address;
  return `${a.streetAddress}, ${a.addressLocality}, ${a.addressRegion} ${a.postalCode}, ${a.countryName}`;
}
