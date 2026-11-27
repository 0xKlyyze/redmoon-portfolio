import type { Metadata } from "next";
import { ORG, FOUNDER } from "./entities";
import { canonicalFor, pageByPath } from "./pages";

/** Builds per-page metadata from the registry so head tags never drift. */
export function pageMetadata(path: string, overrides: Metadata = {}): Metadata {
  const page = pageByPath(path);
  const canonical = canonicalFor(path);
  // The layout template appends " | Redmoon". Skip it when the title already
  // names the brand, or it renders "About Redmoon | Redmoon".
  const namesBrand = page.title.includes(ORG.name);
  return {
    title: namesBrand ? { absolute: page.title } : page.title,
    description: page.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: ORG.name,
      locale: "en_US",
      url: canonical,
      title: page.title,
      description: page.description,
    },
    twitter: {
      card: "summary_large_image",
      site: ORG.twitterHandle,
      creator: FOUNDER.twitterHandle,
      title: page.title,
      description: page.description,
    },
    ...overrides,
  };
}
