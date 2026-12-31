import * as THREE from "three";
import type { AsteroidData } from "@/types";
import type { ViewportAnchor } from "./cameraFraming";

/** Compact portrait-mobile orbital range (desktop/landscape retain original AsteroidData radii). */
export const PORTRAIT_MIN_ORBIT_RADIUS = 5.8;
export const PORTRAIT_MAX_ORBIT_RADIUS = 11.0;

/** Compact portrait-mobile debris belt bounds (desktop/landscape retain 6.2..16). */
export const PORTRAIT_DEBRIS_INNER_RADIUS = 5.2;
export const PORTRAIT_DEBRIS_OUTER_RADIUS = 11.4;

/** Tightened portrait-mobile Redmoon logo ring radii for clean separation inside orbit 1. */
export const PORTRAIT_LOGO_RING_RADII = [3.85, 4.35, 4.85] as const;
export const DESKTOP_LOGO_RING_RADII = [4.5, 5.2, 5.8] as const;

/** Diagonal "Portrait Orrery" tilt around Z (~45.8 deg) and per-orbit X inclination spread (~+-8.6 deg). */
export const PORTRAIT_ORRERY_TILT_Z = 0.8;
export const PORTRAIT_ORBIT_INCLINATION_MAX = 0.15;

/**
 * Portrait overview elevation pitch (48 deg) and upward sky anchor above the bottom Ephemeris Plate.
 * Combined with the 45.8 deg Z-tilt, this yields an effective ~31 deg viewing angle onto the orbital
 * plane—opening the ellipses vertically so asteroid labels overlap far less while preserving 3D depth.
 */
export const PORTRAIT_OVERVIEW_PITCH = (48 * Math.PI) / 180;
export const PORTRAIT_OVERVIEW_ANCHOR: ViewportAnchor = { u: 0.5, v: 0.44 };

/** Portrait vertical FOV range and horizontal fill budget (leaves ~5% tightest-side / ~9% avg margin). */
export const PORTRAIT_FOV_MIN = 56;
export const PORTRAIT_FOV_MAX = 64;
const PORTRAIT_HORIZONTAL_FILL = 0.9;
const PORTRAIT_MIN_CAMERA_DISTANCE = 22;
const PORTRAIT_MAX_CAMERA_DISTANCE = 40;

/** Computes dynamic min/max `orbitDistance` from runtime store asteroids (works with static or Firestore data). */
export function getOrbitDistanceBounds(
    asteroids: ReadonlyArray<Pick<AsteroidData, "orbitDistance">>,
): { min: number; max: number } {
    if (asteroids.length === 0) {
        return { min: 8, max: 16 };
    }
    let min = Infinity;
    let max = -Infinity;
    for (const asteroid of asteroids) {
        const d = asteroid.orbitDistance;
        if (Number.isFinite(d)) {
            if (d < min) min = d;
            if (d > max) max = d;
        }
    }
    if (!Number.isFinite(min) || !Number.isFinite(max)) {
        return { min: 8, max: 16 };
    }
    return { min, max };
}

/** Remaps an asteroid's desktop orbital distance into the compact portrait range `5.8..11.0`. */
export function remapPortraitOrbitDistance(
    orbitDistance: number,
    minOrbitDistance: number,
    maxOrbitDistance: number,
): number {
    const span = maxOrbitDistance - minOrbitDistance;
    if (span <= 1e-4) {
        return (PORTRAIT_MIN_ORBIT_RADIUS + PORTRAIT_MAX_ORBIT_RADIUS) * 0.5;
    }
    const t = THREE.MathUtils.clamp((orbitDistance - minOrbitDistance) / span, 0, 1);
    return THREE.MathUtils.lerp(PORTRAIT_MIN_ORBIT_RADIUS, PORTRAIT_MAX_ORBIT_RADIUS, t);
}

/** Returns the largest remapped portrait orbit radius across the active asteroid set. */
export function getPortraitMaxOrbitRadius(
    asteroids: ReadonlyArray<Pick<AsteroidData, "orbitDistance">>,
): number {
    if (asteroids.length === 0) {
        return PORTRAIT_MAX_ORBIT_RADIUS;
    }
    const { min, max } = getOrbitDistanceBounds(asteroids);
    let maxRemapped = 0;
    for (const asteroid of asteroids) {
        const r = remapPortraitOrbitDistance(asteroid.orbitDistance, min, max);
        if (r > maxRemapped) maxRemapped = r;
    }
    return maxRemapped > 0 ? maxRemapped : PORTRAIT_MAX_ORBIT_RADIUS;
}

/** Symmetric per-orbit X inclination spread across `[-0.12, +0.12]` rad for sculptural 3D orrery depth. */
export function getPortraitOrbitInclination(index: number, totalCount: number): number {
    if (totalCount <= 1) return 0;
    return ((index / (totalCount - 1)) * 2 - 1) * PORTRAIT_ORBIT_INCLINATION_MAX;
}

/** Portrait vertical FOV clamped smoothly into `[56°, 64°]` based on viewport aspect ratio. */
export function computePortraitFov(aspect: number): number {
    const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 390 / 844;
    const t = THREE.MathUtils.clamp((safeAspect - 0.45) / (0.85 - 0.45), 0, 1);
    return THREE.MathUtils.lerp(PORTRAIT_FOV_MAX, PORTRAIT_FOV_MIN, t);
}

export interface PortraitOverviewCamera {
    position: [number, number, number];
    distance: number;
    fov: number;
}

/**
 * Solves the exact perspective camera distance so 100% of all tilted & inclined orbits up to
 * `maxOrbitRadius` fit inside the horizontal portrait viewport with comfortable left/right breathing room.
 */
export function computePortraitOverviewCamera(
    aspect: number,
    maxOrbitRadius: number,
): PortraitOverviewCamera {
    const safeAspect = Number.isFinite(aspect) && aspect > 0 ? Math.min(aspect, 0.99) : 390 / 844;
    const radius = Number.isFinite(maxOrbitRadius) && maxOrbitRadius > 0
        ? maxOrbitRadius
        : PORTRAIT_MAX_ORBIT_RADIUS;

    const fov = computePortraitFov(safeAspect);
    const tanHalfV = Math.tan(THREE.MathUtils.degToRad(fov) * 0.5);
    const tanHalfH = tanHalfV * safeAspect;
    const k = PORTRAIT_HORIZONTAL_FILL * tanHalfH;

    const cosPhi = Math.cos(PORTRAIT_ORRERY_TILT_Z);
    const sinPhi = Math.sin(PORTRAIT_ORRERY_TILT_Z);
    const cosPitch = Math.cos(PORTRAIT_OVERVIEW_PITCH);
    const sinPitch = Math.sin(PORTRAIT_OVERVIEW_PITCH);

    // Closed-form perspective bound across the inclination fan [-alphaMax, 0, +alphaMax]:
    // For x(t) = a cos t + b sin t and depthOffset(t) = c cos t + e sin t,
    // max_t |x(t)| / (D - depthOffset(t)) <= k  <=>  D >= max(hypot(a +- k*c, b +- k*e)) / k.
    let requiredDistance = 0;
    const inclinations = [-PORTRAIT_ORBIT_INCLINATION_MAX, 0, PORTRAIT_ORBIT_INCLINATION_MAX];
    for (const alpha of inclinations) {
        const cosAlpha = Math.cos(alpha);
        const sinAlpha = Math.sin(alpha);
        const a = radius * cosPhi;
        const b = radius * sinAlpha * sinPhi;
        const c = radius * sinPhi * sinPitch;
        const e = radius * (-sinAlpha * cosPhi * sinPitch + cosAlpha * cosPitch);
        const dPos = Math.hypot(a + k * c, b + k * e) / k;
        const dNeg = Math.hypot(a - k * c, b - k * e) / k;
        if (dPos > requiredDistance) requiredDistance = dPos;
        if (dNeg > requiredDistance) requiredDistance = dNeg;
    }

    const distance = THREE.MathUtils.clamp(
        requiredDistance,
        PORTRAIT_MIN_CAMERA_DISTANCE,
        PORTRAIT_MAX_CAMERA_DISTANCE,
    );

    return {
        position: [0, distance * sinPitch, distance * cosPitch],
        distance,
        fov,
    };
}
