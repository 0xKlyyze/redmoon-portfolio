import type { AsteroidData } from "@/types";
import type { ProductEntry } from "./entities";

const GEOMETRIES: AsteroidData["visualAsset"]["geometry"][] = ["icosahedron", "dodecahedron", "octahedron"];

const PRODUCT_LOGOS: Record<string, string> = {
  yomimaru: "/logos/yomimaru-icon.png",
  yomitabi: "/logos/yomitabi-icon.webp",
  tangence: "/logos/tangence-mark.svg",
  orbit: "/logos/orbit-icon.png",
};

/**
 * Shapes a registry product into the AsteroidData the 3D scene, the
 * /api/projects static fallback and the admin panel expect. Only used when
 * Firestore is unreachable or empty; Firestore documents remain the runtime
 * source for the scene.
 */
export function toAsteroidData(product: ProductEntry, index: number): AsteroidData {
  return {
    id: product.slug,
    name: product.name,
    tagline: product.tagline,
    visualAsset: {
      geometry: GEOMETRIES[index % GEOMETRIES.length],
      color: product.color,
      size: product.status === "Live" ? 0.9 : 0.7,
      logo: PRODUCT_LOGOS[product.slug] ?? "/logos/favicon.svg",
    },
    orbitDistance: 8 + index * 2,
    orbitSpeed: 0.2 - index * 0.03,
    status: product.status,
    metadata: {
      pricingModel: product.slug === "yomimaru" ? "Subscription" : "Free",
      techStack: ["TypeScript", "React"],
      description: product.description,
      links: {
        liveUrl: product.url,
        liveLabel: product.cta,
        supportEmail: product.supportEmail,
      },
    },
    ...(product.heroVideo ? { heroVideo: product.heroVideo } : {}),
    ...(product.gallery && product.gallery.length > 0
      ? {
          gallery: product.gallery,
          screenshots: product.gallery.map((item) => item.url),
        }
      : {}),
  };
}
