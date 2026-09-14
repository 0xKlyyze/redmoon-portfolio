import type { MetadataRoute } from "next";
import { PAGES, canonicalFor } from "@/lib/seo/pages";

/**
 * lastModified comes from the hand-stamped date in lib/seo/pages.ts, never
 * from the build clock: a lastmod that changes on every deploy is noise.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((page) => ({
    url: canonicalFor(page.path),
    lastModified: page.lastUpdated,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
