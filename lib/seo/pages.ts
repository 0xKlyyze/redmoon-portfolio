/**
 * Registry of every indexable URL on redmoon.red.
 *
 * The sitemap, footer, breadcrumbs and the post-build check all read this
 * list, so a page cannot be indexable without being registered here.
 *
 * `lastUpdated` is hand-stamped on purpose. A sitemap lastmod that is just
 * "now" at build time is noise search engines learn to ignore. Bump the date
 * when the page's content changes, not when the site redeploys. Legal pages
 * take their date from the document's own effective date.
 */
import { ORG, SITE_ORIGIN } from "./entities";

export interface PageEntry {
  path: string;
  /**
   * Without the brand: the layout template appends " | Redmoon". A title that
   * already names Redmoon is used as is (lib/seo/metadata.ts), and the
   * post-build check fails any rendered title that names it twice.
   */
  title: string;
  description: string;
  lastUpdated: string; // YYYY-MM-DD
  priority: number;
  changeFrequency: "yearly" | "monthly" | "weekly";
}

export const LEGAL_SLUGS = [
  "privacy-policy",
  "terms-of-service",
  "cookie-policy",
  "refund-policy",
] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export const LEGAL_TITLES: Record<LegalSlug, string> = {
  "privacy-policy": "Privacy policy",
  "terms-of-service": "Terms of service",
  "cookie-policy": "Cookie policy",
  "refund-policy": "Refund policy",
};

/** Effective dates as printed in content/legal/*.md. Keep in sync. */
export const LEGAL_EFFECTIVE_DATES: Record<LegalSlug, string> = {
  "privacy-policy": "2026-09-14",
  "terms-of-service": "2026-09-14",
  "cookie-policy": "2026-09-14",
  "refund-policy": "2026-09-14",
};

export const PAGES: readonly PageEntry[] = [
  {
    path: "/",
    title: "Redmoon | Design-led software studio",
    description: ORG.description,
    lastUpdated: "2026-12-01",
    priority: 1.0,
    changeFrequency: "monthly",
  },
  {
    path: "/about",
    title: "About Redmoon",
    description:
      "Redmoon Systems OÜ is an Estonian software studio founded by Maxime Pitaval. Company details, registry information, founder profile and contact.",
    lastUpdated: "2026-12-01",
    priority: 0.9,
    changeFrequency: "monthly",
  },
  {
    path: "/products",
    title: "Products",
    description:
      "What Redmoon makes: Yomimaru, the Japanese reading app, Yomitabi, the Japan travel journal, Tangence for solo founders, and the Orbit and Nutriko betas.",
    lastUpdated: "2026-11-27",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/products/yomimaru",
    title: "Yomimaru, the Japanese reading app",
    description:
      "Yomimaru is Redmoon's Japanese reading app: native texts with adaptive furigana, instant lookups and an AI grammar tutor. A product of Redmoon Systems OÜ.",
    lastUpdated: "2026-11-27",
    priority: 0.9,
    changeFrequency: "monthly",
  },
  {
    path: "/products/yomitabi",
    title: "Yomitabi, the Japan travel journal",
    description:
      "Yomitabi is Redmoon's free travel journal of Japan off the beaten path: first-hand trips, dated facts and the Japanese you'll read there.",
    lastUpdated: "2026-12-01",
    priority: 0.9,
    changeFrequency: "monthly",
  },
  {
    path: "/products/tangence",
    title: "Tangence, the task manager for solo founders",
    description:
      "Tangence, formerly Forge, is Redmoon's task manager for solo founders who build with AI coding agents. Capture, AI sorting, batches to your agent.",
    lastUpdated: "2026-11-27",
    priority: 0.9,
    changeFrequency: "monthly",
  },
  ...LEGAL_SLUGS.map<PageEntry>((slug) => ({
    path: `/legal/${slug}`,
    title: LEGAL_TITLES[slug],
    description: `${LEGAL_TITLES[slug]} for redmoon.red, operated by Redmoon Systems OÜ.`,
    lastUpdated: LEGAL_EFFECTIVE_DATES[slug],
    priority: 0.3,
    changeFrequency: "yearly",
  })),
];

export function pageByPath(path: string): PageEntry {
  const page = PAGES.find((p) => p.path === path);
  if (!page) throw new Error(`Unregistered page: ${path}`);
  return page;
}

/** Next.js normalises the root canonical to no trailing slash; match it. */
export function canonicalFor(path: string): string {
  return path === "/" ? SITE_ORIGIN : `${SITE_ORIGIN}${path}`;
}
