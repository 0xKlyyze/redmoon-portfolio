import type {
  AsteroidData,
  ProductFeature,
  ProductGalleryImage,
  ProductHeroVideo,
} from "@/types";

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
 * Cleans an array of ProductGalleryImage entries, dropping invalid/empty URLs
 * and omitting blank optional alt/caption keys.
 */
export function normalizeImageList(raw?: ProductGalleryImage[] | null): ProductGalleryImage[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const items: ProductGalleryImage[] = [];
  for (const entry of raw) {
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
 * Normalizes standalone product gallery images from either the rich `gallery`
 * field or the legacy `screenshots: string[]` array, preserving order.
 */
export function normalizeGallery(
  source?: Pick<AsteroidData, "gallery" | "screenshots"> | null,
): ProductGalleryImage[] {
  if (!source) return [];

  if (Array.isArray(source.gallery) && source.gallery.length > 0) {
    return normalizeImageList(source.gallery);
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
 * Normalizes a feature's attached screenshots (0, 1, or multiple).
 */
export function normalizeFeatureImages(
  feature?: Pick<ProductFeature, "images"> | null,
): ProductGalleryImage[] {
  return normalizeImageList(feature?.images);
}

/**
 * Normalizes a product's feature list and any per-feature screenshots.
 */
export function normalizeFeatures(raw?: ProductFeature[] | null): ProductFeature[] {
  if (!Array.isArray(raw)) return [];
  const result: ProductFeature[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const name = typeof item.name === "string" ? item.name.trim() : "";
    const description = typeof item.description === "string" ? item.description.trim() : "";
    if (!name && !description) continue;
    const icon = typeof item.icon === "string" && item.icon.trim() ? item.icon.trim() : "Layers";
    const images = normalizeImageList(item.images);
    result.push({
      name,
      description,
      icon,
      ...(images.length > 0 ? { images } : {}),
    });
  }
  return result;
}

/**
 * Counts total attached images across per-feature screenshots and standalone gallery.
 */
export function countProductImages(
  source?: Pick<AsteroidData, "gallery" | "screenshots" | "metadata"> | null,
): number {
  if (!source) return 0;
  const featureCount = (source.metadata?.features ?? []).reduce(
    (sum, feature) => sum + normalizeFeatureImages(feature).length,
    0,
  );
  return featureCount + normalizeGallery(source).length;
}

/**
 * Sanitizes incoming project media fields before Firestore persistence,
 * including optional per-feature screenshots inside `metadata.features`.
 */
export function sanitizeProjectMediaInput(body: Record<string, unknown>): {
  hasHeroVideo: boolean;
  heroVideo: ProductHeroVideo | null;
  hasGallery: boolean;
  gallery: ProductGalleryImage[];
  screenshots: string[];
  hasFeatures: boolean;
  features: ProductFeature[];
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

  const metadata = body.metadata as Record<string, unknown> | undefined;
  const hasFeatures = Boolean(metadata && typeof metadata === "object" && "features" in metadata);
  const features = hasFeatures
    ? normalizeFeatures(metadata?.features as ProductFeature[] | undefined)
    : [];

  return {
    hasHeroVideo,
    heroVideo,
    hasGallery,
    gallery,
    screenshots: gallery.map((item) => item.url),
    hasFeatures,
    features,
  };
}
