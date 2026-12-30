import type { AsteroidData, ProductGalleryImage, ProductHeroVideo } from "@/types";

/**
 * Only allow http(s) URLs or root-relative local paths for rendered media.
 * Rejects protocol-relative URLs (`//...`), `javascript:`, `data:`, etc.
 */
export function isSafeMediaUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Normalizes an optional hero demo video from Firestore or static product data.
 * Returns null if no valid video URL is present.
 */
export function normalizeHeroVideo(
  source?: Pick<AsteroidData, "heroVideo"> | null,
): ProductHeroVideo | null {
  const raw = source?.heroVideo;
  if (!raw || !isSafeMediaUrl(raw.url)) return null;

  const normalized: ProductHeroVideo = {
    url: raw.url.trim(),
  };

  if (isSafeMediaUrl(raw.poster)) {
    normalized.poster = raw.poster.trim();
  }

  const caption = typeof raw.caption === "string" ? raw.caption.trim() : "";
  if (caption) {
    normalized.caption = caption;
  }

  return normalized;
}

/**
 * Normalizes product gallery images from either the rich `gallery` field or
 * the legacy `screenshots: string[]` array, preserving order and dropping
 * empty or unsafe URLs.
 */
export function normalizeGallery(
  source?: Pick<AsteroidData, "gallery" | "screenshots"> | null,
): ProductGalleryImage[] {
  if (!source) return [];

  if (Array.isArray(source.gallery) && source.gallery.length > 0) {
    const items: ProductGalleryImage[] = [];
    for (const entry of source.gallery) {
      if (!entry || !isSafeMediaUrl(entry.url)) continue;
      const item: ProductGalleryImage = { url: entry.url.trim() };
      const alt = typeof entry.alt === "string" ? entry.alt.trim() : "";
      const caption = typeof entry.caption === "string" ? entry.caption.trim() : "";
      if (alt) item.alt = alt;
      if (caption) item.caption = caption;
      items.push(item);
    }
    return items;
  }

  if (Array.isArray(source.screenshots) && source.screenshots.length > 0) {
    const items: ProductGalleryImage[] = [];
    for (const rawUrl of source.screenshots) {
      if (!isSafeMediaUrl(rawUrl)) continue;
      items.push({ url: rawUrl.trim() });
    }
    return items;
  }

  return [];
}

/**
 * Sanitizes incoming project media fields before Firestore persistence.
 * Keeps legacy `screenshots` in sync with `gallery` so older readers stay valid.
 */
export function sanitizeProjectMediaInput(body: Record<string, unknown>): {
  hasHeroVideo: boolean;
  heroVideo: ProductHeroVideo | null;
  hasGallery: boolean;
  gallery: ProductGalleryImage[];
  screenshots: string[];
} {
  const hasHeroVideo = "heroVideo" in body;
  const heroVideo = hasHeroVideo
    ? normalizeHeroVideo({ heroVideo: body.heroVideo as ProductHeroVideo | null })
    : null;

  const hasGallery = "gallery" in body || "screenshots" in body;
  const gallery = hasGallery
    ? normalizeGallery({
        gallery: Array.isArray(body.gallery) ? (body.gallery as ProductGalleryImage[]) : undefined,
        screenshots: Array.isArray(body.screenshots) ? (body.screenshots as string[]) : undefined,
      })
    : [];

  return {
    hasHeroVideo,
    heroVideo,
    hasGallery,
    gallery,
    screenshots: gallery.map((item) => item.url),
  };
}
