/**
 * Static fallback for the 3D scene and the /api/projects route.
 *
 * Derived from lib/seo/entities.ts so the fallback can never show products
 * that do not exist. Firestore `projects` documents (edited in the admin
 * panel) remain the runtime source for the scene; everything indexable on
 * the site reads lib/seo/entities.ts directly.
 */
import type { AsteroidData } from "@/types";
import { PRODUCTS } from "@/lib/seo/entities";
import { toAsteroidData } from "@/lib/seo/toAsteroid";

export const ASTEROIDS: AsteroidData[] = PRODUCTS.map(toAsteroidData);
